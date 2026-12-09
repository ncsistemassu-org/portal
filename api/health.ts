import { configStatus } from "../server/upstream";

export const config = { runtime: "edge" };

/**
 * GET /api/health — diagnóstico do proxy.
 * Não expõe valores; diz apenas se as variáveis existem e em que scope corre.
 */
export default function handler(request: Request): Response {
  const payload = {
    ok: configStatus.configured,
    mode: "proxy",
    ...configStatus,
    hint: configStatus.configured
      ? "Configurado. Se o formulário falhar, veja os logs da função /api/contact."
      : "Adicione SUPABASE_URL e SUPABASE_ANON_KEY em Vercel → Settings → Environment Variables (Production e Preview) e faça um novo deploy.",
    timestamp: new Date().toISOString(),
  };

  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response(JSON.stringify({ error: "Método não permitido." }), {
      status: 405,
      headers: { "Content-Type": "application/json; charset=utf-8" },
    });
  }

  return new Response(JSON.stringify(payload), {
    status: configStatus.configured ? 200 : 503,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}
