import { AppButton } from "@/components/ui/button/AppButton";
import { cn } from "@/utils/cn";

interface AppPaginationProps {
  /** Trang hiện tại, đánh số từ 0. */
  pageIndex: number;
  pageCount: number;
  onPageChange: (pageIndex: number) => void;
  /** `aria-label` đã bản địa hoá — bản thân các nút chỉ hiển thị ‹ / ›. */
  prevLabel: string;
  nextLabel: string;
  className?: string;
}

/**
 * Hiển thị nút trang trước/sau kèm "trang hiện tại / tổng số trang".
 *
 * `pageCount` bằng 0 → vẫn hiển thị `1 / 1` và khoá cả hai nút.
 */
export function AppPagination({
  pageIndex,
  pageCount,
  onPageChange,
  prevLabel,
  nextLabel,
  className,
}: AppPaginationProps) {
  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      <AppButton
        variant="secondary"
        aria-label={prevLabel}
        disabled={pageIndex <= 0}
        onClick={() => onPageChange(pageIndex - 1)}
      >
        ‹
      </AppButton>
      <span className="text-sm text-muted-app">
        {pageIndex + 1} / {Math.max(1, pageCount)}
      </span>
      <AppButton
        variant="secondary"
        aria-label={nextLabel}
        disabled={pageIndex + 1 >= pageCount}
        onClick={() => onPageChange(pageIndex + 1)}
      >
        ›
      </AppButton>
    </div>
  );
}
