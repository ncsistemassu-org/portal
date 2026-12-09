import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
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
}));
