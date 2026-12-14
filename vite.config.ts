import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const supabaseUrl = env.VITE_SUPABASE_URL;
  const anonKey = env.VITE_SUPABASE_ANON_KEY;
  const upstreamHeaders = anonKey ? { apikey: anonKey, Authorization: `Bearer ${anonKey}` } : {};

  /**
   * Local mirror of the Vercel functions in `api/`: the browser calls the
   * same-origin `/api/*` and Vite forwards to Supabase, so `npm run dev` uses
   * the real AI instead of the scripted fallback (no CORS involved).
   */
  const proxy =
    supabaseUrl && anonKey
      ? {
          "/api/chat": {
            target: supabaseUrl,
            changeOrigin: true,
            rewrite: (p: string) => p.replace(/^\/api\/chat/, "/functions/v1/chat"),
            headers: upstreamHeaders,
          },
          "/api/contact": {
            target: supabaseUrl,
            changeOrigin: true,
            rewrite: (p: string) => p.replace(/^\/api\/contact/, "/functions/v1/contact-form"),
            headers: upstreamHeaders,
          },
          "/api/visitor": {
            target: supabaseUrl,
            changeOrigin: true,
            rewrite: (p: string) => p.replace(/^\/api\/visitor/, "/functions/v1/visitor"),
            headers: upstreamHeaders,
          },
        }
      : undefined;

  return {
    server: {
      host: "::",
      port: 8080,
      hmr: {
        overlay: false,
      },
      proxy,
      watch: {
        // Tools that save files atomically (editors, sync clients, agent
        // runtimes) create short-lived *.tmpdir folders inside the project.
        // Watching them makes chokidar throw EBUSY on Windows when the temp
        // file disappears mid-scan, which kills the dev server.
        ignored: ["**/*.tmpdir", "**/*.tmpdir/**", "**/*.tmp"],
      },
    },
    plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
  };
});
