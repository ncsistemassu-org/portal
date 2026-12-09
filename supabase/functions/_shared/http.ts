/**
 * Shared HTTP helpers for the site's Edge Functions.
 *
 * CORS policy (strict, with safe defaults):
 *   - `ALLOWED_ORIGINS` unset/empty → `*` so a missing secret never breaks prod.
 *   - `*` present → `*`.
 *   - exact origins or globs (`https://*.vercel.app`) → the request origin is
 *     echoed back when it matches.
 *   - no match → the header is **omitted** (never an empty value, which browsers
 *     reject with a confusing "Failed to fetch").
 */

const RAW_ALLOWED = Deno.env.get("ALLOWED_ORIGINS") ?? "";

const ALLOWED_ORIGINS = RAW_ALLOWED.split(",")
  .map((value) => value.trim().replace(/^["']|["']$/g, ""))
  .filter(Boolean);

const globToRegExp = (pattern: string): RegExp =>
  new RegExp(
    `^${pattern
      .split("*")
      .map((part) => part.replace(/[.+?^${}()|[\]\\]/g, "\\$&"))
      .join("[^/]*")}$`,
    "i",
  );

const isAllowed = (origin: string): boolean =>
  ALLOWED_ORIGINS.some((entry) => (entry.includes("*") ? globToRegExp(entry).test(origin) : entry === origin));

export function corsHeaders(origin: string | null): Record<string, string> {
  const unrestricted = ALLOWED_ORIGINS.length === 0 || ALLOWED_ORIGINS.includes("*");

  const headers: Record<string, string> = {
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };

  if (unrestricted) {
    headers["Access-Control-Allow-Origin"] = "*";
    return headers;
  }

  if (origin && isAllowed(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  } else {
    console.warn("cors_origin_blocked", origin ?? "(sem origem)", ALLOWED_ORIGINS.join(","));
  }

  return headers;
}

export function jsonResponse(body: unknown, status = 200, origin: string | null = null): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders(origin), "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}

export function preflight(origin: string | null): Response {
  return new Response(null, { status: 204, headers: corsHeaders(origin) });
}

/** Rejects oversized payloads before they reach JSON.parse. */
export function assertSmallBody(request: Request, maxBytes = 16_384): boolean {
  const declared = Number(request.headers.get("content-length") ?? "0");
  return !Number.isFinite(declared) || declared <= maxBytes;
}

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]!.trim();
  return request.headers.get("cf-connecting-ip") ?? request.headers.get("x-real-ip") ?? "unknown";
}

/** Stable, privacy-friendly identifier for logs and rate limiting. */
export async function hashIp(ip: string): Promise<string> {
  const data = new TextEncoder().encode(`ncs:${ip}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .slice(0, 8)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}
