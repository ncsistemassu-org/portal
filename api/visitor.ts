import { forward } from "../server/upstream";

export const config = { runtime: "edge" };

/** POST /api/visitor → Supabase `visitor`. */
export default function handler(request: Request): Promise<Response> {
  return forward(request, "visitor");
}
