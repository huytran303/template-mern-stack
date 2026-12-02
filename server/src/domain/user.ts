import { randomUUID } from "node:crypto";
import { z } from "zod";
import { DomainError } from "./errors.js";

export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
}

// Một trang của danh sách — `total` đếm mọi bản ghi khớp để caller tính được số trang.
export interface UserPage {
  items: User[];
  total: number;
}

// Port — infra hiện thực, usecase sử dụng. Đặt ở đây để domain sở hữu hợp đồng.
export interface UserRepository {
  /** Tìm người dùng theo email (so khớp chính xác); trả về `null` nếu không có. */
  findByEmail(email: string): Promise<User | null>;
  /** Ném `DomainError("email already registered", "conflict")` khi email bị trùng. */
  save(user: User): Promise<void>;
  /**
   * Trả về một trang, mới nhất trước: bỏ qua `offset` dòng, tối đa `limit` dòng; `search` lọc theo
   * chuỗi con không phân biệt hoa/thường trên tên hoặc email.
   */
  list(limit: number, offset: number, search?: string): Promise<UserPage>;
}

// Nguồn sự thật duy nhất cho hợp đồng tạo người dùng — kiểm tra ở đây, công bố qua `openapi.ts`.
export const CreateUser = z
  .object({
    // 254 = độ dài địa chỉ tối đa theo RFC 5321 — chuỗi không giới hạn sẽ cho bất kỳ ai làm phình storage/index
    email: z.string().trim().toLowerCase().max(254, "email too long").email("invalid email"),
    name: z.string().trim().min(1, "name must be 1-100 chars").max(100, "name must be 1-100 chars"),
  })
  .strict();

// Hợp đồng query cho danh sách — có giới hạn để không bao giờ trả về cả collection.
export const ListUsersQuery = z
  .object({
    limit: z.coerce
      .number()
      .int()
      .min(1, "limit must be 1-100")
      .max(100, "limit must be 1-100")
      .default(20),
    // giới hạn vì `skip()` của Mongo phải duyệt qua mọi document bị bỏ qua — offset quá lớn là bẫy hiệu năng
    offset: z.coerce
      .number()
      .int()
      .min(0, "offset must be 0-10000")
      .max(10000, "offset must be 0-10000")
      .default(0),
    // giới hạn để từ khoá tìm kiếm không biến thành một lượt quét regex không giới hạn
    search: z.string().trim().max(100, "search too long").optional(),
  })
  .strict();

/**
 * Tạo thực thể `User` mới từ input thô sau khi kiểm tra bằng `CreateUser`.
 *
 * Vì sao: email được `trim` và đưa về chữ thường ngay trong schema để unique index bắt được
 * trường hợp trùng khác hoa/thường; `id` và `createdAt` do domain sinh, không lấy từ client.
 *
 * Trường thừa trong input → lỗi `validation` (schema `strict`).
 *
 * @param input - Body request chưa kiểm tra.
 * @throws `DomainError` loại `validation` nếu input sai hợp đồng; `message` lấy từ issue đầu tiên,
 * `details` chứa mọi issue.
 */
export function newUser(input: unknown): User {
  const parsed = CreateUser.safeParse(input);
  if (!parsed.success)
    throw new DomainError(
      parsed.error.issues[0]?.message ?? "invalid input",
      "validation",
      parsed.error.issues,
    );
  return { id: randomUUID(), ...parsed.data, createdAt: new Date() };
}

/**
 * Kiểm tra query danh sách và điền giá trị mặc định (`limit` 20, `offset` 0).
 *
 * Vì sao: query string luôn là chuỗi nên `limit`/`offset` được ép sang số tại đây.
 *
 * `search` chỉ toàn khoảng trắng → thành chuỗi rỗng, repository coi như không lọc.
 *
 * @throws `DomainError` loại `validation` nếu `limit`, `offset` hoặc `search` vượt giới hạn,
 * hoặc query có tham số lạ.
 */
export function newListQuery(input: unknown): z.infer<typeof ListUsersQuery> {
  const parsed = ListUsersQuery.safeParse(input);
  if (!parsed.success)
    throw new DomainError(
      parsed.error.issues[0]?.message ?? "invalid query",
      "validation",
      parsed.error.issues,
    );
  return parsed.data;
}
