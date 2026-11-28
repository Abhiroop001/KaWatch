import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  server: {
    proxy: {
      "/api": { target: "http://127.0.0.1:8000", changeOrigin: true },
      "^/health$": { target: "http://127.0.0.1:8000", changeOrigin: true },
      "^/predict/?$": { target: "http://127.0.0.1:8000", changeOrigin: true },
      "^/upload_and_predict/?$": { target: "http://127.0.0.1:8000", changeOrigin: true },
      "^/upload/?$": { target: "http://127.0.0.1:8000", changeOrigin: true },
      "/files": { target: "http://127.0.0.1:8000", changeOrigin: true },
      "/outputs": { target: "http://127.0.0.1:8000", changeOrigin: true },
      "/samples": { target: "http://127.0.0.1:8000", changeOrigin: true },
    },
  },
});
