/**
 * POST /functions/v1/contact-form
 *
 * Validates the website contact form, stores it in `contact_messages` with the
 * service role and (optionally) emails the team through Resend.
 *
 * Required secrets (already injected by Supabase): SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
 * Optional: ALLOWED_ORIGINS, RESEND_API_KEY, NOTIFY_EMAIL, NOTIFY_FROM
 */
import { createClient } from "npm:@supabase/supabase-js@2";
import { z } from "npm:zod@3";

import { assertSmallBody, clientIp, hashIp, jsonResponse, preflight } from "../_shared/http.ts";
import { rateLimit } from "../_shared/rate-limit.ts";

const schema = z.object({
  name: z.string().trim().min(2, "Indique o seu nome.").max(120, "Nome demasiado longo."),
  email: z.string().trim().toLowerCase().email("Email inválido.").max(200),
  phone: z
    .string()
    .trim()
    .max(20)
    .regex(/^[+()\d\s.-]{6,20}$/, "Telefone inválido.")
    .optional()
    .or(z.literal("")),
  message: z.string().trim().min(10, "Mensagem demasiado curta.").max(2000, "Mensagem demasiado longa."),
  company: z.string().trim().max(120).optional(),
  website: z.string().max(200).optional(), // honeypot
  source: z.string().trim().max(40).optional(),
  locale: z.string().trim().max(20).optional(),
});

type Payload = z.infer<typeof schema>;

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);

async function notifyByEmail(payload: Payload, id: string): Promise<void> {
  const apiKey = Deno.env.get("RESEND_API_KEY");
  const to = Deno.env.get("NOTIFY_EMAIL");
  if (!apiKey || !to) return;

  const from = Deno.env.get("NOTIFY_FROM") ?? "NCSISTEMAS <no-reply@ncsistemas.it.ao>";

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: to.split(",").map((value) => value.trim()),
      reply_to: payload.email,
      subject: `Novo contacto: ${payload.name}`,
      html: `
        <h2>Novo pedido pelo site</h2>
        <p><strong>Nome:</strong> ${escapeHtml(payload.name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(payload.email)}</p>
        <p><strong>Telefone:</strong> ${escapeHtml(payload.phone || "—")}</p>
        <p><strong>Mensagem:</strong></p>
        <p style="white-space:pre-wrap">${escapeHtml(payload.message)}</p>
        <hr />
        <p style="color:#666;font-size:12px">ID ${id} · ${new Date().toISOString()}</p>
      `,
    }),
  });

  if (!response.ok) {
    console.error("resend_error", response.status, await response.text());
  }
}

Deno.serve(async (request) => {
  const origin = request.headers.get("origin");

  if (request.method === "OPTIONS") return preflight(origin);
  if (request.method !== "POST") return jsonResponse({ error: "Método não permitido." }, 405, origin);

  if (!assertSmallBody(request)) return jsonResponse({ error: "Pedido demasiado grande." }, 413, origin);

  const ip = clientIp(request);
  if (!rateLimit(`contact:${ip}`, 5, 60_000)) {
    return jsonResponse({ error: "Demasiados envios. Tente novamente dentro de um minuto." }, 429, origin);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "Corpo inválido." }, 400, origin);
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      fields[key] ??= issue.message;
    }
    return jsonResponse({ error: "Verifique os campos assinalados.", fields }, 422, origin);
  }

  const payload = parsed.data;

  // Honeypot filled → answer as success, store nothing.
  if (payload.website && payload.website.trim().length > 0) {
    return jsonResponse({ ok: true }, 200, origin);
  }

  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false },
  });

  const { data, error } = await supabase
    .from("contact_messages")
    .insert({
      name: payload.name,
      email: payload.email,
      phone: payload.phone || null,
      company: payload.company || null,
      message: payload.message,
      source: payload.source ?? "website",
      locale: payload.locale ?? null,
      ip_hash: await hashIp(ip),
      user_agent: request.headers.get("user-agent")?.slice(0, 400) ?? null,
    })
    .select("id")
    .single();

  if (error) {
    console.error("contact_insert_error", error.message);
    return jsonResponse({ error: "Não foi possível registar a mensagem." }, 500, origin);
  }

  // Email is best-effort: a failure must not lose the stored message.
  try {
    await notifyByEmail(payload, data.id);
  } catch (notifyError) {
    console.error("contact_notify_error", notifyError);
  }

  return jsonResponse({ ok: true, id: data.id }, 200, origin);
});
