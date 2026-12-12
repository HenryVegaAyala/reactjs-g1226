import react from '@vitejs/plugin-react'
import {defineConfig} from 'vite'
import {fileURLToPath, URL} from "node:url";

// https://vite.dev/config/
export default defineConfig({
    devtools: {
        // Remove this `apply` property to enable devtools for build as well
        apply: 'serve',
    },
    resolve: {
        alias: {
            "@": fileURLToPath(new URL("./src", import.meta.url)),
            "@img": fileURLToPath(new URL("./src/assets", import.meta.url)),
        }
    },
    plugins: [react()],
})
