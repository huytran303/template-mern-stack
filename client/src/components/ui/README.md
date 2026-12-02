# components/ui/

Bộ component nguyên tử, không phụ thuộc nghiệp vụ. Mỗi component một thư mục, tiền tố
`App` (`AppButton`, `AppTable`, …). Style bằng token (`--color-*-app`) + `cn()` — không
dùng mã hex, không dùng template literal trong `className`.
