/**
 * POST /functions/v1/visitor
 *
 * Records consented visitor context and navigation events (page views, chat
 * opened, geolocation granted, CTA clicks). Kept separate from `chat` so the
 * widget and the rest of the site share one ingestion point.
 *
 * Secrets: SUPABASE_URL/SERVICE_ROLE_KEY (auto), ALLOWED_ORIGINS,
 *          CAPTURE_IP (default on), GEO_LOOKUP (default off)
 */
import { createClient } from "npm:@supabase/supabase-js@2";
import { z } from "npm:zod@3";

import { assertSmallBody, clientIp, jsonResponse, preflight } from "../_shared/http.ts";
import { rateLimit } from "../_shared/rate-limit.ts";
import { contextSchema, recordEvent, upsertVisitor } from "../_shared/visitor.ts";

const schema = z.object({
  event: z.enum(["page_view", "session_start", "chat_open", "chat_message", "geo_granted", "form_start", "cta_click"]),
  path: z.string().max(300).optional(),
  meta: z.record(z.unknown()).optional(),
  context: contextSchema,
});

Deno.serve(async (request) => {
  const origin = request.headers.get("origin");

  if (request.method === "OPTIONS") return preflight(origin);
  if (request.method !== "POST") return jsonResponse({ error: "Método não permitido." }, 405, origin);
  if (!assertSmallBody(request)) return jsonResponse({ error: "Pedido demasiado grande." }, 413, origin);

  const ip = clientIp(request);
  if (!rateLimit(`visitor:${ip}`, 90, 60_000)) {
    return jsonResponse({ ok: true, throttled: true }, 200, origin);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "Corpo inválido." }, 400, origin);
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) return jsonResponse({ error: "Contexto inválido." }, 422, origin);

  const { event, path, meta, context } = parsed.data;

  // Analytics requires consent; without it we accept and discard (no 4xx noise).
  if (!context.consent?.analytics && !context.visitorId) {
    return jsonResponse({ ok: true, stored: false, reason: "no_consent" }, 200, origin);
  }

  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false },
  });

  try {
    const visitorId = await upsertVisitor(supabase, context, ip);

    const eventStored = await recordEvent(supabase, {
      visitorId,
      sessionId: context.sessionId ?? null,
      name: event,
      path: path ?? context.page?.path ?? null,
      meta: {
        ...meta,
        geo: context.geo ? { lat: context.geo.latitude, lng: context.geo.longitude } : null,
        referrer: context.page?.referrer ?? null,
      },
    });

    return jsonResponse({ ok: true, stored: Boolean(visitorId), eventStored, visitorId }, 200, origin);
  } catch (error) {
    console.error("visitor_error", error);
    return jsonResponse({ ok: false, error: "Falha ao registar o evento." }, 500, origin);
  }
});
