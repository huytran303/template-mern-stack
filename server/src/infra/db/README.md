# infra/db/

Hiện thực các port repository của domain bằng Mongoose — mỗi port một file
`mongo-<entity>-repository.ts` — cùng các tiện ích DB (seed). Ngoài `infra/` không nơi
nào đụng tới Mongoose.
