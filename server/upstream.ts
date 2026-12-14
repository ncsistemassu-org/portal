/**
 * Same-origin bridge between the browser and the Supabase Edge Functions.
 *
 * Why it exists: the static site is served by Vercel, and calling Supabase
 * directly from another origin requires CORS + shipping the anon key in the
 * bundle. With `/api/*` the browser talks to its own domain: no preflight, no
 * key in the client, and the upstream can be swapped without touching the UI.
 *
 * Server-side env (Vercel → Settings → Environment Variables, scope Production
 * **e** Preview). `VITE_*` names are accepted as a fallback because the anon key
 * is public — this keeps deployments working when only the legacy names exist.
 */

const pick = (...names: string[]): string => {
  for (const name of names) {
    const value = process.env[name];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return "";
};

export const SUPABASE_URL = pick("SUPABASE_URL", "VITE_SUPABASE_URL").replace(/\/+$/, "");
export const SUPABASE_KEY = pick("SUPABASE_ANON_KEY", "VITE_SUPABASE_ANON_KEY", "SUPABASE_PUBLISHABLE_KEY", "VITE_SUPABASE_PUBLISHABLE_KEY");

export const backendConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY);

/** Non-secret diagnostics for /api/health. */
export const configStatus = {
  configured: backendConfigured,
  hasUrl: Boolean(SUPABASE_URL),
  hasKey: Boolean(SUPABASE_KEY),
  usedViteUrl: !process.env.SUPABASE_URL && Boolean(process.env.VITE_SUPABASE_URL),
  usedViteKey: !process.env.SUPABASE_ANON_KEY && Boolean(process.env.VITE_SUPABASE_ANON_KEY),
  deploymentEnv: process.env.VERCEL_ENV ?? process.env.NODE_ENV ?? null,
  urlHost: SUPABASE_URL ? SUPABASE_URL.replace(/^https?:\/\//, "").split("/")[0] : null,
};

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });

const FORWARDED_HEADERS = ["x-chat-session", "x-chat-exchange", "x-chat-logged", "x-ai-provider"];

export async function forward(request: Request, path: string): Promise<Response> {
  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: { "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "content-type" },
    });
  }

  if (request.method !== "POST") return json({ error: "Método não permitido." }, 405);

  if (!backendConfigured) {
    console.error("proxy_not_configured", JSON.stringify(configStatus));
    return json(
      {
        error: "not_configured",
        message: "SUPABASE_URL/SUPABASE_ANON_KEY ausentes no servidor.",
        diagnostics: configStatus,
      },
      503,
    );
  }

  let body: string;
  try {
    body = await request.text();
  } catch {
    return json({ error: "Corpo inválido." }, 400);
  }

  let upstream: Response;
  try {
    upstream = await fetch(`${SUPABASE_URL}/functions/v1/${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${SUPABASE_KEY}`,
        apikey: SUPABASE_KEY,
      },
      body,
    });
  } catch (error) {
    console.error("upstream_unreachable", path, error);
    return json({ error: "upstream_unreachable", message: "Não foi possível contactar o serviço." }, 502);
  }

  const headers = new Headers({
    "Content-Type": upstream.headers.get("Content-Type") ?? "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });

  for (const name of FORWARDED_HEADERS) {
    const value = upstream.headers.get(name);
    if (value) headers.set(name, value);
  }

  return new Response(upstream.body, { status: upstream.status, headers });
}
