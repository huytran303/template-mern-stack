import { type SelectHTMLAttributes } from "react";

import { cn } from "@/utils/cn";

interface AppTableLimitSelectProps extends Omit<
  SelectHTMLAttributes<HTMLSelectElement>,
  "onChange" | "value"
> {
  value: number;
  onChange: (limit: number) => void;
  /** Nhãn đã bản địa hoá, hiển thị trước ô chọn. */
  label: string;
  /** Danh sách lựa chọn tuỳ chỉnh — mặc định khớp giới hạn `limit` của API (tối đa 100). */
  options?: number[];
}

const DEFAULT_OPTIONS = [5, 10, 20, 50, 100];

/** Hiển thị ô chọn số dòng mỗi trang cho table, kèm nhãn. */
export function AppTableLimitSelect({
  value,
  onChange,
  label,
  options = DEFAULT_OPTIONS,
  className,
  ...props
}: AppTableLimitSelectProps) {
  return (
    <label className={cn("flex items-center gap-2 text-sm text-muted-app", className)}>
      {label}
      {/* `appearance-none` ẩn mũi tên mặc định của trình duyệt để span ▾ thay thế — giữ hai thứ này đồng bộ. */}
      <span className="relative">
        <select
          className="appearance-none rounded-md border border-border-app bg-surface-app py-1 pl-2.5 pr-7 text-sm text-text-app transition-colors hover:border-muted-app focus:border-primary-app focus:outline-none"
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          {...props}
        >
          {options.map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
        <span
          aria-hidden
          className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-xs"
        >
          ▾
        </span>
      </span>
    </label>
  );
}
