import { describe, expect, it } from "vitest";
import type { UserRepository } from "../../src/domain/user.js";
import { openApiDocument } from "../../src/interface/http/openapi.js";
import { buildApp } from "../../src/interface/http/server.js";

const stubRepo: UserRepository = {
  findByEmail: async () => null,
  save: async () => undefined,
  list: async () => ({ items: [], total: 0 }),
};

// Góc nhìn tối giản vào nội bộ router của Express 5 — đủ để liệt kê các route đã mount.
interface Layer {
  name: string;
  route?: { path: string; methods: Record<string, boolean> };
  matchers?: Array<(path: string) => false | { path: string }>;
  handle?: { stack?: Layer[] };
}

const HTTP_METHODS = ["get", "post", "put", "patch", "delete"];

describe("openapi document", () => {
  // Duyệt router thật của app, nên thêm route mà không ghi tài liệu (hoặc ghi tài liệu cho route
  // không tồn tại) sẽ fail ở đây. Lệch ở mức trường được bắt lúc compile: schema `User` trong
  // `openapi.ts` `satisfies` dạng wire của thực thể domain.
  it("matches the routes the app actually serves", () => {
    const app = buildApp({ userRepo: stubRepo, dbReady: () => true });
    const base = openApiDocument.servers?.[0]?.url ?? "";
    expect(base).toBe("/api/v1");

    const served = new Set<string>();
    const stack = (app as unknown as { router: { stack: Layer[] } }).router.stack;
    for (const layer of stack) {
      if (layer.route) {
        if (layer.route.path.startsWith(`${base}/`)) {
          for (const method of Object.keys(layer.route.methods)) {
            served.add(`${method} ${layer.route.path.slice(base.length)}`);
          }
        }
      } else if (layer.name === "router") {
        // ponytail: chỉ xử lý một cấp `Router` được mount — đúng với cấu trúc thực tế của app
        const match = layer.matchers?.[0]?.(`${base}/probe`);
        if (match && match.path === base) {
          for (const sub of layer.handle?.stack ?? []) {
            if (!sub.route) continue;
            for (const method of Object.keys(sub.route.methods)) {
              served.add(`${method} ${sub.route.path}`);
            }
          }
        }
      }
    }

    const documented = new Set<string>();
    for (const [path, item] of Object.entries(openApiDocument.paths ?? {})) {
      for (const method of HTTP_METHODS) {
        if (item && method in item) documented.add(`${method} ${path}`);
      }
    }

    expect([...served].sort()).toEqual([...documented].sort());
  });
});
