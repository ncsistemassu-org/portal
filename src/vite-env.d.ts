/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Supabase project URL, e.g. https://abcdefgh.supabase.co */
  readonly VITE_SUPABASE_URL?: string;
  /** Supabase anon (public) key — safe to ship to the browser. */
  readonly VITE_SUPABASE_ANON_KEY?: string;
  /**
   * Same-origin proxy base (Vercel `/api/*`). Present — even empty, meaning the
   * current domain — switches the client to proxy mode.
   */
  readonly VITE_API_BASE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
