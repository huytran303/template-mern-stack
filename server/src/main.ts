import mongoose from "mongoose";
import { buildApp } from "./interface/http/server.js";
import { loadConfig } from "./infra/config/index.js";
import { ensureUserIndexes, mongoUserRepository } from "./infra/db/mongo-user-repository.js";

const config = loadConfig(); // việc đầu tiên — thoát nếu env không hợp lệ

try {
  await mongoose.connect(config.MONGO_URI);
  await ensureUserIndexes();
} catch (err) {
  console.error("❌ mongo connection failed:", err instanceof Error ? err.message : err);
  process.exit(1); // fail fast — không bao giờ phục vụ khi không có database
}
console.log("mongo connected");

const app = buildApp({
  userRepo: mongoUserRepository(),
  dbReady: () => mongoose.connection.readyState === 1,
});
const server = app.listen(config.PORT, () => {
  console.log(`server listening on :${config.PORT} (${config.NODE_ENV})`);
});

let shuttingDown = false;
for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => {
    if (shuttingDown) process.exit(1); // tín hiệu thứ hai = thôi chờ, thoát ngay
    shuttingDown = true;
    // Hạn chót drain — một request đang treo không được chặn SIGTERM cho tới khi nền tảng gửi SIGKILL.
    setTimeout(() => {
      console.error("shutdown deadline hit — forcing exit");
      process.exit(1);
    }, 10_000);
    server.close(() => {
      mongoose.disconnect().finally(() => process.exit(0));
    });
    server.closeIdleConnections();
  });
}
