import { Router } from "express";
import type { UserRepository } from "../../domain/user.js";
import { listUsers, registerUser } from "../../usecase/users.js";
import { ok } from "./response.js";

/**
 * Tạo router cho tài nguyên `/users` (liệt kê và đăng ký người dùng).
 *
 * Vì sao: không có `try/catch` vì Express 5 tự chuyển promise bị reject sang `errorHandler`.
 */
export function userRoutes(repo: UserRepository): Router {
  const router = Router();

  router.get("/users", async (req, res) => {
    ok(res, await listUsers(repo, req.query)); // query (`limit`, `offset`, `search`) được kiểm tra theo `ListUsersQuery` trong domain
  });

  router.post("/users", async (req, res) => {
    const user = await registerUser(repo, req.body); // được kiểm tra theo `CreateUser` trong domain
    ok(res, user, 201);
  });

  return router;
}
