import { Toaster, toast, type ToasterProps } from "sonner";

// API toast của dự án bọc sonner — file duy nhất được import thư viện này.
// Tên biến thể khớp design token ("danger", không phải "error" của sonner).
export const appToast = {
  success: (message: string) => toast.success(message),
  danger: (message: string) => toast.error(message),
  warning: (message: string) => toast.warning(message),
};

interface AppToasterProps {
  theme: ToasterProps["theme"];
}

/**
 * Hiển thị vùng chứa toast; chỉ mount một lần, trong `App.tsx`.
 *
 * Vì sao: `theme` giữ toast đồng bộ với công tắc `.dark`; `richColors` cho mỗi biến thể một cặp
 * màu nền/chữ đủ tương phản ở cả hai theme.
 */
export function AppToaster({ theme }: AppToasterProps) {
  return <Toaster richColors closeButton position="top-right" theme={theme} />;
}
