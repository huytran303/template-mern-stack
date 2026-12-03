import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Nạp `.env` ở thư mục gốc để `npm test` ở local chạy thật integration test (CI đặt env trực tiếp).
try {
  process.loadEnvFile(fileURLToPath(new URL("../.env", import.meta.url)));
} catch {
  // không có `.env` — integration test tự bỏ qua khi thiếu `MONGO_URI`
}

export default defineConfig({});
