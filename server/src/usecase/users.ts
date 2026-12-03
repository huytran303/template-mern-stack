import {
  newListQuery,
  newUser,
  type User,
  type UserPage,
  type UserRepository,
} from "../domain/user.js";

/**
 * Đăng ký người dùng mới: kiểm tra input rồi lưu qua repository.
 *
 * @param input - Body request thô, chưa kiểm tra.
 * @returns Người dùng vừa tạo, đã có `id` và `createdAt`.
 * @throws `DomainError` loại `validation` nếu input không hợp lệ.
 * @throws `DomainError` loại `conflict` nếu email đã tồn tại.
 */
export async function registerUser(repo: UserRepository, input: unknown): Promise<User> {
  const user = newUser(input);
  await repo.save(user); // tính duy nhất là hợp đồng của repo (unique index) — kiểm tra trước ở đây sẽ bị race
  return user;
}

/**
 * Trả về một trang người dùng theo query đã được kiểm tra.
 *
 * @param query - Query string thô; bỏ trống thì dùng mặc định `limit` 20, `offset` 0.
 * @throws `DomainError` loại `validation` nếu `limit`, `offset` hoặc `search` không hợp lệ.
 */
export async function listUsers(repo: UserRepository, query: unknown = {}): Promise<UserPage> {
  const q = newListQuery(query); // hàm `async` để lỗi validation luôn thành promise bị reject thay vì ném đồng bộ
  return repo.list(q.limit, q.offset, q.search);
}
