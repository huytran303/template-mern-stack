# interface/http/

Adapter Express. Phần khung cố định: `server.ts` (app), `middleware.ts` (ghi log + ánh xạ
lỗi), `response.ts` (response contract — nơi DUY NHẤT gọi `res.json()`), `openapi.ts`
(/docs). Route thêm dần theo từng resource, mỗi resource một file `<resource>-routes.ts`,
gắn dưới `/api/v1`. Chỉ chuyển đổi HTTP ↔ lời gọi usecase; không chứa logic nghiệp vụ.
