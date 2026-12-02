import express from "express";
import type { UserRepository } from "../../domain/user.js";
import { errorHandler, requestLogger } from "./middleware.js";
import { openApiDocument } from "./openapi.js";
import { fail } from "./response.js";
import { userRoutes } from "./user-routes.js";

// Serialize một lần — tài liệu không bao giờ thay đổi sau khi khởi động.
const openApiJson = JSON.stringify(openApiDocument);

// ponytail: Swagger UI từ CDN (đã ghim version + SRI hash, nên response CDN bị sửa sẽ không được
// thực thi) — vendor `swagger-ui-dist` về local nếu cần dev offline.
const docsHtml = `<!doctype html>
<html>
<head>
  <title>${openApiDocument.info.title}</title>
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5.17.14/swagger-ui.css"
    integrity="sha384-wxLW6kwyHktdDGr6Pv1zgm/VGJh99lfUbzSn6HNHBENZlCN7W602k9VkGdxuFvPn"
    crossorigin="anonymous" />
</head>
<body>
  <div id="swagger"></div>
  <script src="https://unpkg.com/swagger-ui-dist@5.17.14/swagger-ui-bundle.js"
    integrity="sha384-wmyclcVGX/WhUkdkATwhaK1X1JtiNrr2EoYJ+diV3vj4v6OC5yCeSu+yW13SYJep"
    crossorigin="anonymous"></script>
  <script>SwaggerUIBundle({ url: "/docs/openapi.json", dom_id: "#swagger" });</script>
</body>
</html>`;

/**
 * Dựng Express app với toàn bộ middleware, route API và trang tài liệu OpenAPI.
 *
 * Vì sao: dependency được truyền từ ngoài vào để test dựng được app với repo giả, không cần Mongo.
 *
 * @param deps - `dbReady` trả về `true` khi database sẵn sàng; `/api/v1/health` dựa vào nó.
 */
export function buildApp(deps: { userRepo: UserRepository; dbReady: () => boolean }) {
  const app = express();
  app.disable("x-powered-by");
  app.use((_req, res, next) => {
    // ponytail: bộ security header cơ bản, không cần dependency `helmet` — thêm CSP khi app có trang thật
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("Referrer-Policy", "no-referrer");
    next();
  });
  app.use(requestLogger); // đặt trước body parsing để request bị parser từ chối vẫn có dòng log
  app.use(express.json());
  app.get("/api/v1/health", (_req, res) => {
    const ok = deps.dbReady(); // 503 khi DB không sẵn sàng, để orchestrator ngừng định tuyến vào đây
    res.status(ok ? 200 : 503).json({ ok });
  });
  app.use("/api/v1", userRoutes(deps.userRepo));
  app.get("/docs/openapi.json", (_req, res) => {
    res.type("json").send(openApiJson);
  });
  app.get("/docs", (_req, res) => {
    res.type("html").send(docsHtml);
  });
  app.use((req, res) => {
    fail(res, req, 404, "not_found", "not found"); // giữ hợp đồng error envelope cho cả đường dẫn không tồn tại
  });
  app.use(errorHandler);
  return app;
}
