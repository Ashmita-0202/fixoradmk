import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const rootDir = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig(({ mode }) => {
  // The dev proxy target lives in .env so it can differ per developer machine.
  // Kept out of the bundle — only VITE_-prefixed vars reach client code, and this
  // one deliberately does not carry that prefix.
  const env = loadEnv(mode, rootDir, "");
  // Use the HTTPS launch profile directly so the API's HTTPS redirection
  // doesn't send proxied browser requests to a cross-origin URL.
  const apiTarget = env.VITE_DEV_API_TARGET || "https://localhost:7182";

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        "@": path.resolve(rootDir, "src"),
      },
    },
    server: {
      port: Number(env.VITE_DEV_PORT) || 5173,
      // Keep the app on one predictable origin. Vite's fallback ports have
      // separate browser storage, which makes a login on one port look absent
      // when the user opens another.
      strictPort: true,
      proxy: {
        // Proxied rather than called cross-origin on purpose: this keeps local
        // API calls same-origin and avoids depending on browser CORS configuration.
        "/api": {
          target: apiTarget,
          changeOrigin: true,
          secure: false,
        },
      },
    },
    build: {
      outDir: "dist",
      sourcemap: mode !== "production",
      rollupOptions: {
        output: {
          manualChunks: {
            react: ["react", "react-dom", "react-router-dom"],
            charts: ["recharts"],
          },
        },
      },
    },
  };
});
