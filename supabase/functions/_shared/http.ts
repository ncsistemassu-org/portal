/**
 * Shared HTTP helpers for the site's Edge Functions.
 * CORS is allow-list based: set ALLOWED_ORIGINS="https://ncsistemas.it.ao,http://localhost:8080".
 */

const ALLOWED_ORIGINS = (Deno.env.get("ALLOWED_ORIGINS") ?? "*")
  .split(",")
  .map((value) => value.trim())
  .filter(Boolean);

export function corsHeaders(origin: string | null): Record<string, string> {
  const wildcard = ALLOWED_ORIGINS.includes("*");
  
  // CORREÇÃO: Não usa mais fallback para a primeira origem. 
  // Se a origem não estiver na lista, retorna vazio e o navegador bloqueia (comportamento correto).
  const matched = origin ? ALLOWED_ORIGINS.find((value) => value === origin) : null;
  const allowed = wildcard ? "*" : (matched ?? "");

  return {
    "Access-Control-Allow-Origin": allowed,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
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