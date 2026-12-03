import "./index.css";
import "./i18n"; // khởi tạo i18next trước lần render đầu tiên
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { App } from "./App.js";

const queryClient = new QueryClient({
  // Mỗi trang được coi là mới trong 30s — quay lại trang đó trong khoảng này sẽ dùng cache, không refetch.
  defaultOptions: { queries: { staleTime: 30_000 } },
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>,
);
