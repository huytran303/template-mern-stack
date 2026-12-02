// Các loại lỗi nghiệp vụ — tầng interface ánh xạ chúng sang HTTP status (ARCH-02).
export type DomainErrorKind = "validation" | "conflict" | "not_found";

/**
 * Lỗi nghiệp vụ do domain và usecase ném ra; `kind` quyết định HTTP status trong `errorHandler`.
 *
 * @param details - Dữ liệu có cấu trúc đi kèm (ví dụ danh sách issue của zod), được trả nguyên cho client.
 */
export class DomainError extends Error {
  constructor(
    message: string,
    readonly kind: DomainErrorKind = "validation",
    readonly details?: unknown,
  ) {
    super(message);
    this.name = "DomainError";
  }
}
