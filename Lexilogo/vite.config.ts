import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import pkg from "./package.json";

/** Same-origin `/api/*` → Fastify on 3001 (dev + preview). */
const apiProxy = {
  "/api": "http://127.0.0.1:3001",
} as const;

export default defineConfig({
  /** Chemins relatifs dans `dist/index.html` → déploiement sous-dossier / WordPress sans réécrire `/assets`. */
  base: "./",
  plugins: [react()],
  define: {
    __APP_VERSION__: JSON.stringify((pkg as any).version),
  },
  server: {
    port: 5173,
    // Si 5173 est déjà pris, Vite s’arrête au lieu de passer à 5174/5175 (sinon le navigateur
    // reste sur un ancien onglet / ancien bundle = « vieille » page titre).
    strictPort: true,
    headers: {
      "Cache-Control": "no-store",
    },
    proxy: apiProxy,
  },
  preview: {
    port: 4173,
    strictPort: true,
    headers: {
      "Cache-Control": "no-store",
    },
    proxy: apiProxy,
  },
});

