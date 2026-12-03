import type { Request, Response } from "express";

/**
 * Gửi success envelope — dạng duy nhất mà mọi response 2xx đi qua.
 *
 * `data` là `undefined` → trả về `null`.
 */
export function ok(res: Response, data: unknown, status = 200) {
  res.status(status).json({
    statusCode: status,
    message: "success",
    data: data ?? null,
    timestamp: new Date().toISOString(),
  });
}

/**
 * Gửi error envelope — dạng duy nhất mà mọi response không phải 2xx đi qua.
 *
 * `details` chỉ xuất hiện trong body khi được truyền vào.
 */
export function fail(
  res: Response,
  req: Request,
  status: number,
  error: string,
  message: string,
  details?: unknown,
) {
  res.status(status).json({
    statusCode: status,
    error,
    message,
    ...(details !== undefined ? { details } : {}),
    timestamp: new Date().toISOString(),
    path: req.originalUrl,
  });
}
