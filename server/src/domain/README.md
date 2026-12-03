# domain/

Lõi nghiệp vụ thuần: entity + factory kiểm tra dữ liệu, interface của repository (port)
và `DomainError`. Mỗi entity/khái niệm một file. Không import gì từ tầng khác; không bao
giờ ghi log, không đụng tới env/DB/HTTP.
