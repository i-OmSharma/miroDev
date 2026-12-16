import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const path = (p: string) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [
      { find: /^@\/convex\//, replacement: path("../backend/convex/") },
      { find: /^@\//, replacement: path("./src/") },
    ],
    // backend/convex files must use this folder's copy of convex.
    dedupe: ["convex"],
  },
  server: {
    port: 5173,
    strictPort: true,
    proxy: { "/api": "http://localhost:4000" },
    fs: { allow: [".."] },
  },
});
