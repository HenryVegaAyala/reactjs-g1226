import { fileURLToPath } from "node:url";

import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
    // En `pnpm dev` el modo es "development", así que lee .env.development
    const env = loadEnv(mode, fileURLToPath(new URL(".", import.meta.url)));

    return {
        devtools: {
            // Remove this `apply` property to enable devtools for build as well
            apply: "serve",
        },
        resolve: {
            alias: {
                "@": fileURLToPath(new URL("./src", import.meta.url)),
            },
        },
        server: {
            proxy: {
                "/coursera": {
                    target: env.VITE_API_URL,
                    changeOrigin: true,
                    rewrite: (ruta) => ruta.replace(/^\/coursera/, ""),
                },
            },
        },
        plugins: [react()],
    };
});
