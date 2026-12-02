import {
  columnVisibilityFeature,
  createPaginatedRowModel,
  createSortedRowModel,
  rowPaginationFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_text,
  tableFeatures,
  type ReactTable,
  type RowData,
} from "@tanstack/react-table";

import { AppEmptyState } from "@/components/ui/empty-state/AppEmptyState";
import { AppSkeleton } from "@/components/ui/skeleton/AppSkeleton";

// Một bộ feature dùng chung cho mọi App table — v9 chỉ cung cấp API cho các feature đã đăng ký,
// nên cả bộ `ui/table/` (pagination, column toggle) đều định kiểu theo bộ này.
// `sortFns` phải liệt kê mọi fn mà resolver 'auto' có thể chọn cho các cột của ta
// (dữ liệu chuỗi → "text"/"alphanumeric"), nếu không v9 âm thầm quay về `sortFn_basic`.
export const appTableFeatures = tableFeatures({
  columnVisibilityFeature,
  rowPaginationFeature,
  rowSortingFeature,
  paginatedRowModel: createPaginatedRowModel(),
  sortedRowModel: createSortedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric, text: sortFn_text },
});
export type AppTableFeatures = typeof appTableFeatures;

interface AppTableProps<T extends RowData> {
  table: ReactTable<AppTableFeatures, T>;
  /** Hiển thị bên trong body khi không có dòng nào — header vẫn được giữ. */
  emptyMessage: string;
  /** Lần tải đầu: hiển thị một trang dòng skeleton thay cho trạng thái rỗng. */
  loading?: boolean;
}

/**
 * Hiển thị bảng TanStack Table với header bấm để sắp xếp, dòng skeleton khi đang tải và trạng thái rỗng.
 *
 * Số dòng skeleton bằng `pageSize` hiện tại (mặc định 5 nếu table không có state phân trang).
 */
export function AppTable<T extends RowData>({ table, emptyMessage, loading }: AppTableProps<T>) {
  const rows = table.getRowModel().rows;
  return (
    <div aria-busy={loading} className="overflow-x-auto rounded-lg border border-border-app">
      <table className="w-full text-sm">
        <thead className="bg-surface-app">
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header) => {
                const sorted = header.column.getIsSorted();
                return (
                  <th
                    key={header.id}
                    aria-sort={
                      sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : undefined
                    }
                    className="px-3 py-2 text-left font-medium text-muted-app"
                  >
                    {header.isPlaceholder ? null : header.column.getCanSort() ? (
                      <button
                        type="button"
                        onClick={header.column.getToggleSortingHandler()}
                        className="inline-flex items-center gap-1 font-medium"
                      >
                        <table.FlexRender header={header} />
                        {sorted === "asc" && <span aria-hidden>↑</span>}
                        {sorted === "desc" && <span aria-hidden>↓</span>}
                      </button>
                    ) : (
                      <table.FlexRender header={header} />
                    )}
                  </th>
                );
              })}
            </tr>
          ))}
        </thead>
        <tbody>
          {loading ? (
            Array.from({ length: table.options.state?.pagination?.pageSize ?? 5 }, (_, i) => (
              <tr key={i} className="border-t border-border-app">
                {table.getVisibleLeafColumns().map((column) => (
                  <td key={column.id} className="px-3 py-2">
                    <AppSkeleton className="h-5" />
                  </td>
                ))}
              </tr>
            ))
          ) : rows.length === 0 ? (
            <tr className="border-t border-border-app">
              <td colSpan={table.getVisibleLeafColumns().length} className="px-3 py-8 text-center">
                <AppEmptyState message={emptyMessage} />
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={row.id} className="border-t border-border-app hover:bg-surface-app">
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="px-3 py-2">
                    <table.FlexRender cell={cell} />
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
