import { forward } from "../server/upstream";

export const config = { runtime: "edge" };

/** POST /api/chat → Supabase `chat` (SSE streamed straight through). */
export default function handler(request: Request): Promise<Response> {
  return forward(request, "chat");
}
