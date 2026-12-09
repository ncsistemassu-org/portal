import { backendConfigured } from "../server/upstream";

export const config = { runtime: "edge" };

/**
 * GET /api/health — diagnóstico do proxy.
 * Não expõe valores: apenas diz se as variáveis do servidor existem.
 */
export default function handler(request: Request): Response {
  const payload = {
    ok: backendConfigured,
    mode: "proxy",
    backendConfigured,
    hint: backendConfigured
      ? "SUPABASE_URL e SUPABASE_ANON_KEY presentes."
      : "Defina SUPABASE_URL e SUPABASE_ANON_KEY nas Environment Variables da Vercel e faça redeploy.",
    timestamp: new Date().toISOString(),
  };

  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response(JSON.stringify({ error: "Método não permitido." }), {
      status: 405,
      headers: { "Content-Type": "application/json; charset=utf-8" },
    });
  }

  return new Response(JSON.stringify(payload), {
    status: backendConfigured ? 200 : 503,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}
