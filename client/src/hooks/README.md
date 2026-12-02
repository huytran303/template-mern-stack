# hooks/

Các React hook tái sử dụng, mỗi hook một file `use<Name>.ts` — lấy dữ liệu, logic có state
dùng chung. Chỉ dùng state gốc của React (không có thư viện state); gọi `services/` để
truy cập API, không bao giờ `fetch` trực tiếp trong component.
