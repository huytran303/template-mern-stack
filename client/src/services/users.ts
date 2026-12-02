export interface User {
  id: string;
  email: string;
  name: string;
  /** Mốc thời gian ISO — `Date` được serialize thành chuỗi trong JSON. */
  createdAt: string;
}

export interface UserPage {
  items: User[];
  /** Tổng số bản ghi khớp trên mọi trang — quyết định số trang của table. */
  total: number;
}

/**
 * Gọi `GET /api/v1/users` và trả về một trang người dùng.
 *
 * Tham số rỗng hoặc bằng 0 không được gửi lên — server dùng giá trị mặc định.
 *
 * @param signal - Để React Query huỷ request khi query không còn cần.
 * @throws `Error` với message `HTTP <status>` nếu response không thành công.
 */
export async function fetchUsers({
  search,
  limit,
  offset,
  signal,
}: {
  search?: string;
  limit?: number;
  offset?: number;
  signal: AbortSignal;
}): Promise<UserPage> {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (limit) params.set("limit", String(limit));
  if (offset) params.set("offset", String(offset));
  const qs = params.size ? `?${params}` : "";
  const res = await fetch(`/api/v1/users${qs}`, { signal });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const body: { data: UserPage } = await res.json();
  return body.data;
}

/**
 * Gọi `POST /api/v1/users` để tạo người dùng.
 *
 * @throws `Error` mang `message` từ error envelope của server; message rỗng nếu body không phải
 * JSON hoặc không có `message`.
 */
export async function createUser(input: { email: string; name: string }): Promise<User> {
  const res = await fetch("/api/v1/users", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    // Body lỗi không phải lúc nào cũng là JSON (lỗi proxy, trang 404 HTML) — không để `.json()` ném lỗi.
    const body = (await res.json().catch(() => null)) as { message?: string } | null;
    throw new Error(body?.message ?? "");
  }
  const body: { data: User } = await res.json();
  return body.data;
}
