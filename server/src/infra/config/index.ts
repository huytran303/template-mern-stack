import { z } from "zod";

// Nơi DUY NHẤT được phép đọc `process.env` (được `scripts/check-constitution.sh` kiểm tra).
const schema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  MONGO_URI: z.string().min(1, "MONGO_URI is required"),
});

export type Config = z.infer<typeof schema>;

/**
 * Đọc và kiểm tra biến môi trường, trả về cấu hình đã ép kiểu.
 *
 * Vì sao: env sai thì ghi lỗi và thoát tiến trình ngay thay vì ném exception, để server không bao giờ
 * khởi động với cấu hình hỏng.
 */
export function loadConfig(): Config {
  const parsed = schema.safeParse(process.env);
  if (!parsed.success) {
    console.error("❌ Invalid environment:", parsed.error.flatten().fieldErrors);
    process.exit(1); // fail fast — không bao giờ khởi động với cấu hình hỏng
  }
  return parsed.data;
}
