import { STATUS_CODES } from "node:http";
import type { NextFunction, Request, Response } from "express";
import { DomainError, type DomainErrorKind } from "../../domain/errors.js";
import { fail } from "./response.js";

const DOMAIN_STATUS: Record<DomainErrorKind, number> = {
  validation: 400,
  conflict: 409,
  not_found: 404,
};

/**
 * Ghi log truy cập/hiệu năng: một dòng JSON cho mỗi request, kèm thời gian xử lý.
 *
 * Vì sao: log được ghi ở sự kiện `finish` để có status và duration cuối cùng.
 */
export function requestLogger(req: Request, res: Response, next: NextFunction) {
  const start = performance.now();
  const { method, originalUrl } = req; // lấy ngay lúc vào — dùng `originalUrl` vì express ghi đè `req.url`/`req.path` theo từng router được mount
  res.on("finish", () => {
    console.log(
      JSON.stringify({
        ts: new Date().toISOString(),
        method,
        path: originalUrl,
        status: res.statusCode,
        duration_ms: Math.round(performance.now() - start),
      }),
    );
  });
  next();
}

/**
 * Lấy status 4xx mà framework gắn vào lỗi (`status` hoặc `statusCode`), nếu có.
 *
 * @returns Status trong khoảng 400–499, hoặc `undefined` nếu lỗi không mang status 4xx.
 */
function clientErrorStatus(err: unknown): number | undefined {
  if (typeof err !== "object" || err === null) return undefined;
  const { status, statusCode } = err as { status?: unknown; statusCode?: unknown };
  const code = typeof status === "number" ? status : statusCode;
  return typeof code === "number" && code >= 400 && code < 500 ? code : undefined;
}

/**
 * Error handler cuối cùng: chuyển mọi lỗi thành error envelope chuẩn.
 *
 * Vì sao: client chỉ nhận thông điệp an toàn — `DomainError` giữ message của domain, lỗi 4xx của
 * framework chỉ trả reason phrase chung, còn lại là 500 chung chung; nguyên nhân thật chỉ nằm trong log.
 * Phải giữ đủ 4 tham số để express nhận ra đây là error handler.
 *
 * Header đã được gửi → chuyển cho express đóng kết nối.
 */
export function errorHandler(err: unknown, req: Request, res: Response, next: NextFunction) {
  if (res.headersSent) return next(err); // quá muộn để ghi body — để express đóng socket
  if (err instanceof DomainError) {
    fail(res, req, DOMAIN_STATUS[err.kind], err.kind, err.message, err.details);
    return;
  }
  // Lỗi 4xx của framework (body-parser 400/413/415, http-errors) giữ nguyên status, nhưng client chỉ
  // nhận reason phrase chung — `err.message` có thể lặp lại byte thô của request (LOG-01). Ghi log nguyên nhân thật.
  const status = clientErrorStatus(err);
  if (status !== undefined) {
    console.warn(`client error ${status}: ${err instanceof Error ? err.message : String(err)}`);
    const reason = (STATUS_CODES[status] ?? "bad request").toLowerCase();
    fail(res, req, status, reason, reason);
    return;
  }
  console.error(err);
  fail(res, req, 500, "internal server error", "internal server error");
}
