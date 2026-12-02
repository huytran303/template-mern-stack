import mongoose, { Schema } from "mongoose";
import { DomainError } from "../../domain/errors.js";
import type { User, UserRepository } from "../../domain/user.js";

const UserModel = mongoose.model(
  "User",
  new Schema<User>({
    id: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    createdAt: { type: Date, required: true, index: true },
  }),
);

/**
 * Tạo các index của collection người dùng và chờ cho xong.
 *
 * Vì sao: để lỗi build unique index lộ ra lúc khởi động thay vì bị mongoose nuốt mất khi chạy ngầm.
 */
export function ensureUserIndexes(): Promise<void> {
  return UserModel.createIndexes();
}

/** Chuyển document Mongo (đã `lean`) về thực thể domain, bỏ các trường nội bộ như `_id`, `__v`. */
function toDomain(d: User): User {
  return {
    id: d.id,
    email: d.email,
    name: d.name,
    createdAt: d.createdAt,
  };
}

/** Kiểm tra lỗi có phải vi phạm unique index của Mongo (mã `11000`) hay không. */
function isDuplicateKey(err: unknown): boolean {
  return err instanceof mongoose.mongo.MongoServerError && err.code === 11000;
}

/** Tạo `UserRepository` lưu trữ bằng MongoDB qua Mongoose. */
export function mongoUserRepository(): UserRepository {
  return {
    /** Tìm người dùng theo email (so khớp chính xác). */
    async findByEmail(email) {
      const doc = await UserModel.findOne({ email }).lean();
      return doc ? toDomain(doc) : null;
    },
    /**
     * Lưu người dùng mới.
     *
     * @throws `DomainError` loại `conflict` nếu vi phạm unique index (thực tế là email đã tồn tại).
     */
    async save(user) {
      try {
        await UserModel.create(user);
      } catch (err) {
        if (isDuplicateKey(err)) throw new DomainError("email already registered", "conflict");
        throw err;
      }
    },
    /** Trả về một trang người dùng, mới nhất trước, kèm tổng số bản ghi khớp bộ lọc. */
    async list(limit, offset, search) {
      // Escape từ khoá (đã qua zod, giới hạn độ dài) để khớp theo nghĩa đen — không bao giờ thành regex do người dùng dựng.
      const rx = search && new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      const filter = rx ? { $or: [{ name: rx }, { email: rx }] } : {};
      const [docs, total] = await Promise.all([
        UserModel.find(filter).sort({ createdAt: -1 }).skip(offset).limit(limit).lean(),
        UserModel.countDocuments(filter),
      ]);
      return { items: docs.map(toDomain), total };
    },
  };
}
