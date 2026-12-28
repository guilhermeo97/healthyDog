import react from "@vitejs/plugin-react";
import { loadEnv } from "vite";
import { defineConfig } from "vitest/config";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, import.meta.dirname, "API_");
  // A API não tem CORS. O navegador fala só com o Vite, que repassa /api/* para
  // ela sem o prefixo. O prefixo evita conflito entre rotas da API e das telas.
  const proxy = {
    "/api": {
      target: env.API_URL || "http://localhost:3000",
      changeOrigin: true,
      rewrite: (path: string) => path.replace(/^\/api/, ""),
    },
  };

  return {
    plugins: [react()],
    server: { proxy },
    preview: { proxy },
    test: { environment: "jsdom" },
  };
});
