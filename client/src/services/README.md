# services/

Tầng API: các hàm bọc `fetch` thuần cho `/api/v1`, mỗi resource một file. Component và
hook gọi qua đây — không bao giờ `fetch` trực tiếp. Không axios, không thư viện query.
