/**
 * Shared visitor intelligence: validates the browser context, keeps
 * `visitors` up to date and records navigation events.
 *
 * Everything here is consent-gated on the client. The server still defends
 * itself: unknown shapes are rejected, strings are clamped and the MAC
 * address is deliberately absent (browsers cannot expose it).
 */
import { z } from "npm:zod@3";
import type { SupabaseClient } from "npm:@supabase/supabase-js@2";

import { hashIp } from "./http.ts";

export const contextSchema = z.object({
  visitorId: z.string().uuid().optional(),
  sessionId: z.string().uuid().optional(),
  sessionIsNew: z.boolean().optional(),
  consent: z
    .object({
      necessary: z.boolean().optional(),
      analytics: z.boolean().optional(),
      geolocation: z.boolean().optional(),
    })
    .partial()
    .optional(),
  device: z
    .object({
      userAgent: z.string().max(400).optional(),
      platform: z.string().max(60).optional(),
      language: z.string().max(20).optional(),
      timezone: z.string().max(60).optional(),
      screen: z.string().max(20).optional(),
      pixelRatio: z.number().min(0).max(10).optional(),
      deviceType: z.enum(["mobile", "tablet", "desktop", "bot", "unknown"]).optional(),
      deviceHash: z.string().max(64).optional(),
    })
    .partial()
    .optional(),
  geo: z
    .object({
      latitude: z.number().min(-90).max(90),
      longitude: z.number().min(-180).max(180),
      accuracy: z.number().min(0).max(100_000).optional(),
      source: z.enum(["browser", "ip", "manual"]).default("browser"),
    })
    .optional(),
  page: z
    .object({
      path: z.string().max(300).optional(),
      referrer: z.string().max(500).optional(),
      utm: z.record(z.string().max(120)).optional(),
    })
    .partial()
    .optional(),
  /** Chat personalisation: the first name the visitor chose to share. */
  visitor: z
    .object({
      name: z.string().min(1).max(60).optional(),
    })
    .partial()
    .optional(),
});

export type VisitorContext = z.infer<typeof contextSchema>;

export type IpGeo = {
  country: string | null;
  region: string | null;
  city: string | null;
  latitude: number | null;
  longitude: number | null;
};

const geoCache = new Map<string, { value: IpGeo | null; expires: number }>();

/**
 * Optional IP → city lookup. Disabled unless GEO_LOOKUP=on, because it sends
 * the visitor IP to a third party and must be disclosed in the privacy policy.
 */
export async function lookupIpGeo(ip: string): Promise<IpGeo | null> {
  if ((Deno.env.get("GEO_LOOKUP") ?? "off") !== "on") return null;
  if (!ip || ip === "unknown") return null;

  const cached = geoCache.get(ip);
  if (cached && cached.expires > Date.now()) return cached.value;

  try {
    const response = await fetch(`https://ipapi.co/${encodeURIComponent(ip)}/json/`, {
      signal: AbortSignal.timeout(2_500),
      headers: { Accept: "application/json" },
    });
    if (!response.ok) throw new Error(`geo ${response.status}`);

    const data = (await response.json()) as {
      country_name?: string;
      region?: string;
      city?: string;
      latitude?: number;
      longitude?: number;
      error?: boolean;
    };
    if (data.error) throw new Error("geo lookup rejected");

    const value: IpGeo = {
      country: data.country_name ?? null,
      region: data.region ?? null,
      city: data.city ?? null,
      latitude: typeof data.latitude === "number" ? data.latitude : null,
      longitude: typeof data.longitude === "number" ? data.longitude : null,
    };

    geoCache.set(ip, { value, expires: Date.now() + 6 * 60 * 60 * 1000 });
    return value;
  } catch {
    geoCache.set(ip, { value: null, expires: Date.now() + 10 * 60 * 1000 });
    return null;
  }
}

const deviceTypeFromUserAgent = (ua: string, hinted?: string): string => {
  if (hinted) return hinted;
  if (/bot|crawler|spider|crawling/i.test(ua)) return "bot";
  if (/iPad|Tablet|PlayBook|Silk/i.test(ua)) return "tablet";
  if (/Mobi|Android|iPhone|iPod/i.test(ua)) return "mobile";
  return "desktop";
};

/**
 * Creates or refreshes the visitor row and returns its id.
 * Never throws: analytics must not break the chat or the form.
 */
export async function upsertVisitor(
  supabase: SupabaseClient,
  context: VisitorContext | undefined,
  ip: string,
): Promise<string | null> {
  if (!context?.consent?.analytics && !context?.visitorId) return null;

  const visitorId = context.visitorId ?? crypto.randomUUID();
  const device = context.device ?? {};
  const ua = device.userAgent ?? "";
  const deviceType = deviceTypeFromUserAgent(ua, device.deviceType);
  const ipGeo = context.geo ? null : await lookupIpGeo(ip);
  const geo = context.geo ?? null;
  const captureIp = (Deno.env.get("CAPTURE_IP") ?? "on") === "on";

  const row = {
    id: visitorId,
    last_seen: new Date().toISOString(),
    ip: captureIp ? ip : null,
    ip_hash: await hashIp(ip),
    country: ipGeo?.country ?? null,
    region: ipGeo?.region ?? null,
    city: ipGeo?.city ?? null,
    latitude: geo?.latitude ?? ipGeo?.latitude ?? null,
    longitude: geo?.longitude ?? ipGeo?.longitude ?? null,
    accuracy_m: geo?.accuracy ?? null,
    geo_source: geo ? "browser" : ipGeo ? "ip" : null,
    timezone: device.timezone ?? null,
    locale: device.language ?? null,
    language: device.language ?? null,
    user_agent: ua.slice(0, 400) || null,
    platform: device.platform ?? null,
    device_type: deviceType,
    device_hash: device.deviceHash ?? null,
    screen: device.screen ?? null,
    pixel_ratio: device.pixelRatio ?? null,
    referrer: context.page?.referrer ?? null,
    landing_path: context.page?.path ?? null,
    utm: context.page?.utm ?? {},
    consent: context.consent ?? {},
  };

  const { error } = await supabase.from("visitors").upsert(row, { onConflict: "id" });
  if (error) {
    console.error("visitor_upsert_error", error.message);
    return null;
  }

  if (context.sessionIsNew) {
    const { error: bumpError } = await supabase.rpc("bump_visitor_visit", { p_id: visitorId });
    if (bumpError) console.error("visitor_bump_error", bumpError.message);
  }

  return visitorId;
}

export async function recordEvent(
  supabase: SupabaseClient,
  input: {
    visitorId: string | null;
    sessionId?: string | null;
    name: string;
    path?: string | null;
    meta?: Record<string, unknown>;
  },
): Promise<boolean> {
  if (!input.visitorId) return false;

  const { error } = await supabase.from("visitor_events").insert({
    visitor_id: input.visitorId,
    session_id: input.sessionId ?? null,
    name: input.name.slice(0, 60),
    path: input.path?.slice(0, 300) ?? null,
    meta: input.meta ?? {},
  });

  if (error) {
    console.error("event_insert_error", error.message);
    return false;
  }

  return true;
}
