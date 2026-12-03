# usecase/

Các luồng nghiệp vụ, mỗi resource/tính năng một file. Là hàm thuần chỉ phụ thuộc domain
và nhận repository (port) qua tham số — không bao giờ import từ `interface/` hay `infra/`.
