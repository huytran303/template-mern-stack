# infra/config/

Nơi DUY NHẤT được đọc `process.env`. Kiểm tra bằng zod lúc khởi động và trả về `Config`
có kiểu; env sai = `process.exit(1)`.
