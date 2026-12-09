/**
 * Thin client for the site's backend.
 *
 * Two transport modes:
 *   - **proxy** (default on Vercel): same-origin `/api/*`, bridged by the Edge
 *     Functions in `api/`. No CORS, no keys in the browser bundle.
 *   - **direct**: the browser calls Supabase `/functions/v1/*` with the public
 *     anon key (used by local development when `VITE_SUPABASE_*` is set).
 *
 * The anon key is public by design — every write happens server-side with the
 * service role.
 */

const RAW_URL = import.meta.env.VITE_SUPABASE_URL;
const ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
const RAW_API_BASE = import.meta.env.VITE_API_BASE;

const BASE_URL = RAW_URL?.replace(/\/+$/, "") ?? "";
const FUNCTIONS_URL = BASE_URL ? `${BASE_URL}/functions/v1` : "";
const API_BASE = (RAW_API_BASE ?? "").replace(/\/+$/, "");
const directConfigured = Boolean(FUNCTIONS_URL && ANON_KEY);

/**
 * `VITE_API_BASE` present (even empty, meaning "same origin") forces the proxy.
 * Otherwise a production build without Supabase credentials falls back to it.
 */
const proxyMode = RAW_API_BASE !== undefined || (import.meta.env.PROD && !directConfigured);

const endpoints = proxyMode
  ? { contact: `${API_BASE}/api/contact`, chat: `${API_BASE}/api/chat`, visitor: `${API_BASE}/api/visitor` }
  : {
      contact: `${FUNCTIONS_URL}/contact-form`,
      chat: `${FUNCTIONS_URL}/chat`,
      visitor: `${FUNCTIONS_URL}/visitor`,
    };

/** Headers that authenticate the direct mode; the proxy adds them server-side. */
const authHeaders = (): Record<string, string> =>
  proxyMode || !ANON_KEY ? {} : { Authorization: `Bearer ${ANON_KEY}`, apikey: ANON_KEY };

/** True when the browser has enough configuration to reach the backend. */
export const isBackendConfigured = proxyMode || directConfigured;

export interface ContactPayload {
  name: string;
  email: string;
  phone?: string;
  message: string;
  /** Honeypot: must stay empty. Bots fill every field they can see. */
  website?: string;
  locale?: string;
  source?: string;
}

export interface ContactResult {
  ok: boolean;
  id?: string;
  error?: string;
  fields?: Record<string, string>;
}

const CONTACT_TIMEOUT_MS = 15_000;

const readErrorMessage = async (response: Response): Promise<string> => {
  try {
    const data = (await response.json()) as { error?: string; message?: string };
    return data.error ?? data.message ?? `Falha no servidor (${response.status}).`;
  } catch {
    return `Falha no servidor (${response.status}).`;
  }
};

export async function submitContact(payload: ContactPayload): Promise<ContactResult> {
  if (!isBackendConfigured) {
    return {
      ok: false,
      error: "O envio automático ainda não está configurado.",
    };
  }

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), CONTACT_TIMEOUT_MS);

  try {
    const response = await fetch(endpoints.contact, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...authHeaders(),
      },
      body: JSON.stringify({
        ...payload,
        locale: payload.locale ?? navigator.language,
        source: payload.source ?? "contacto",
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      if (response.status === 503) {
        return {
          ok: false,
          error: "O envio automático ainda não está configurado no servidor.",
        };
      }
      if (response.status === 429) {
        return { ok: false, error: "Demasiados envios seguidos. Tente novamente dentro de um minuto." };
      }
      if (response.status === 422) {
        const data = (await response.json().catch(() => ({}))) as { fields?: Record<string, string> };
        return { ok: false, error: "Verifique os campos assinalados.", fields: data.fields };
      }
      return { ok: false, error: await readErrorMessage(response) };
    }

    const data = (await response.json().catch(() => ({}))) as { id?: string };
    return { ok: true, id: data.id };
  } catch (error) {
    // A CORS block, a DNS failure and an offline network all land here — log the
    // real cause so it can be diagnosed from the browser console.
    console.error("[contact-form] pedido falhou", error);
    if (error instanceof DOMException && error.name === "AbortError") {
      return { ok: false, error: "O envio demorou demasiado. Verifique a ligação e tente novamente." };
    }
    return { ok: false, error: "Sem ligação ao servidor. Verifique a internet e tente novamente." };
  } finally {
    window.clearTimeout(timeout);
  }
}

/* ------------------------------------------------------------------ */
/* Visitor intelligence                                                */
/* ------------------------------------------------------------------ */

export interface VisitorEventPayload {
  event: string;
  path?: string;
  meta?: Record<string, unknown>;
  context: unknown;
}

/**
 * Sends one consented navigation event. Uses `keepalive` so a `page_view`
 * fired during navigation is not dropped by the browser.
 */
export async function sendVisitorEvent(payload: VisitorEventPayload): Promise<void> {
  if (!isBackendConfigured) return;

  try {
    await fetch(endpoints.visitor, {
      method: "POST",
      keepalive: true,
      headers: {
        "Content-Type": "application/json",
        ...authHeaders(),
      },
      body: JSON.stringify(payload),
    });
  } catch {
    /* analytics is best effort */
  }
}

/* ------------------------------------------------------------------ */
/* Chat                                                                */
/* ------------------------------------------------------------------ */

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

export interface StreamHandlers {
  onDelta: (chunk: string) => void;
  signal?: AbortSignal;
  /** Consented visitor context forwarded with the first message. */
  context?: unknown;
}

/**
 * Streams the assistant reply as OpenAI-style SSE frames.
 * Returns `{ ok: false }` when the backend is missing or fails, so the widget
 * can fall back to the built-in scripted answers.
 */
export async function streamChatReply(
  turns: ChatTurn[],
  { onDelta, signal, context }: StreamHandlers,
): Promise<{ ok: boolean }> {
  if (!isBackendConfigured) return { ok: false };

  let response: Response;
  try {
    response = await fetch(endpoints.chat, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...authHeaders(),
      },
      body: JSON.stringify({ messages: turns, context }),
      signal,
    });
  } catch {
    return { ok: false };
  }

  if (!response.ok || !response.body) return { ok: false };

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const events = buffer.split("\n\n");
      buffer = events.pop() ?? "";

      for (const event of events) {
        for (const line of event.split("\n")) {
          if (!line.startsWith("data:")) continue;
          const data = line.slice(5).trim();
          if (!data || data === "[DONE]") continue;

          try {
            const parsed = JSON.parse(data) as {
              choices?: Array<{ delta?: { content?: string } }>;
            };
            const delta = parsed.choices?.[0]?.delta?.content;
            if (delta) onDelta(delta);
          } catch {
            /* keep-alive or provider-specific frame — ignore */
          }
        }
      }
    }
  } catch {
    return { ok: false };
  } finally {
    reader.releaseLock();
  }

  return { ok: true };
}
