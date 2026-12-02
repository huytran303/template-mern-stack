import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { createUser, fetchUsers } from "@/services/users";

// Key gốc cho các thao tác cache trên mọi trang (invalidate/cancel khớp theo prefix).
const usersKeyRoot = ["users"] as const;
/** Tạo query key cho một trang từ server — mọi input của `queryFn` đều phải nằm trong key. */
function usersKey(search: string, limit: number, offset: number) {
  return [...usersKeyRoot, search, limit, offset] as const;
}

/**
 * Hook lấy một trang người dùng từ server theo từ khoá tìm kiếm và phân trang.
 *
 * @param offset - Số dòng bỏ qua, không phải chỉ số trang.
 */
export function useUsers(search = "", limit = 20, offset = 0) {
  return useQuery({
    queryKey: usersKey(search, limit, offset),
    queryFn: ({ signal }) => fetchUsers({ search, limit, offset, signal }),
    // Giữ các dòng của trang trước trong lúc tải trang mới — không bị nháy về trạng thái rỗng.
    placeholderData: keepPreviousData,
  });
}

/** Hook tạo người dùng; thành công thì làm mới mọi trang danh sách người dùng trong cache. */
export function useCreateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createUser,
    onSuccess: async () => {
      // Danh sách được lọc ở server — chỉ dựa vào response thì không biết người dùng mới có khớp
      // từ khoá tìm kiếm hiện tại hay không, nên refetch thay vì `setQueryData`.
      await queryClient.invalidateQueries({ queryKey: usersKeyRoot });
    },
  });
}
