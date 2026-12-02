# tests/

`unit/` chạy không cần DB, không cần mạng; `integration/` cần Mongo thật (bị bỏ qua khi
thiếu `MONGO_URI`, biến này tự nạp từ `.env`).
