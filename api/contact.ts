import { forward } from "../server/upstream";

export const config = { runtime: "edge" };

/** POST /api/contact → Supabase `contact-form`. */
export default function handler(request: Request): Promise<Response> {
  return forward(request, "contact-form");
}
