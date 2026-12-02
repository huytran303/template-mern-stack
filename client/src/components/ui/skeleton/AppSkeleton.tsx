import { cn } from "@/utils/cn";

/** Hiển thị khối placeholder nhấp nháy khi đang tải; kích thước do `className` quyết định, ẩn với trình đọc màn hình. */
export function AppSkeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn("animate-pulse rounded bg-border-app", className)} />;
}
