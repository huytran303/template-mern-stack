import path from "node:path";

import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

// Proxy target theo `PORT` trong `.env` ở thư mục gốc — cùng nguồn sự thật với server.
export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { "@": path.resolve(__dirname, "src") },
  },
  server: {
    proxy: { "/api": `http://localhost:${loadEnv(mode, "..", "").PORT || 3000}` },
  },
}));
