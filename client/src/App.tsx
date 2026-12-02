import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { createColumnHelper, useTable, type PaginationState } from "@tanstack/react-table";

import { AppButton } from "@/components/ui/button/AppButton";
import { AppCard } from "@/components/ui/card/AppCard";
import { AppEmptyState } from "@/components/ui/empty-state/AppEmptyState";
import { AppInput } from "@/components/ui/input/AppInput";
import { AppSearchInput } from "@/components/ui/search-input/AppSearchInput";
import { AppSkeleton } from "@/components/ui/skeleton/AppSkeleton";
import { AppSwitch } from "@/components/ui/switch/AppSwitch";
import { AppTable, appTableFeatures } from "@/components/ui/table/AppTable";
import { AppTableColumnToggle } from "@/components/ui/table/AppTableColumnToggle";
import { AppTableLimitSelect } from "@/components/ui/table/AppTableLimitSelect";
import { AppPagination } from "@/components/ui/pagination/AppPagination";
import { AppToaster, appToast } from "@/components/ui/toast/AppToast";
import { useTranslation } from "react-i18next";

import { useCreateUser, useUsers } from "@/hooks/useUsers";
import { type Locale } from "@/i18n";
import { type User } from "@/services/users";
import { formatDate } from "@/utils/formatDate";

type Theme = "light" | "dark";

const columnHelper = createColumnHelper<typeof appTableFeatures, User>();
// Giá trị dự phòng ổn định — tạo `[]` mới mỗi lần render sẽ khiến table dựng lại row model.
const NO_USERS: User[] = [];

/**
 * Trả về theme ban đầu: lựa chọn đã lưu trong `localStorage`, nếu không có thì theo
 * `prefers-color-scheme` của hệ điều hành.
 */
function initialTheme(): Theme {
  const stored = localStorage.getItem("theme");
  if (stored === "light" || stored === "dark") return stored;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/**
 * Trang chính: form thêm người dùng, bảng người dùng có tìm kiếm và phân trang phía server,
 * công tắc theme/ngôn ngữ, và phần demo các component UI.
 */
export function App() {
  const [theme, setTheme] = useState<Theme>(initialTheme);
  const { t, i18n } = useTranslation();
  const locale = i18n.language as Locale; // chỉ bao giờ được đặt thành "en" | "vi" (xem `i18n/index.ts`)

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem("theme", theme);
  }, [theme]);

  const [search, setSearch] = useState("");
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 5 });
  // Phân trang phía server: mỗi trang là một request riêng, kích thước theo ô chọn số dòng.
  const usersQuery = useUsers(
    search,
    pagination.pageSize,
    pagination.pageIndex * pagination.pageSize,
  );
  const createMutation = useCreateUser();

  // Tìm kiếm mới nghĩa là tập kết quả mới — quay về trang đầu.
  const onSearch = useCallback((value: string) => {
    setSearch(value);
    setPagination((p) => (p.pageIndex === 0 ? p : { ...p, pageIndex: 0 }));
  }, []);
  // Đổi số dòng mỗi trang thì quay về trang đầu, vì `offset` cũ có thể vượt quá số trang mới.
  const onPageSize = useCallback((value: number) => {
    setPagination({ pageIndex: 0, pageSize: value });
  }, []);

  const users = usersQuery.data?.items ?? NO_USERS;
  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor("name", { header: t("users.namePlaceholder") }),
        columnHelper.accessor("email", { header: t("users.emailPlaceholder") }),
        // Chuỗi ISO sắp xếp theo text cũng đúng thứ tự thời gian, nên `sortFn` mặc định là đúng.
        columnHelper.accessor("createdAt", {
          header: t("users.createdAtHeader"),
          cell: (info) => formatDate(info.getValue(), locale),
        }),
      ]),
    [t, locale],
  );
  const table = useTable({
    features: appTableFeatures,
    data: users,
    columns,
    state: { pagination },
    onPaginationChange: setPagination,
    // Server lo phân trang; table chỉ tính số trang từ `total` mà server trả về.
    manualPagination: true,
    rowCount: usersQuery.data?.total ?? 0,
  });

  /** Gửi form tạo người dùng; chỉ reset form khi tạo thành công để người dùng sửa lại được nếu lỗi. */
  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    createMutation.mutate(
      { email: String(data.get("email")), name: String(data.get("name")) },
      { onSuccess: () => form.reset() },
    );
  }

  const error = createMutation.isError
    ? createMutation.error.message || t("common.requestFailed")
    : usersQuery.isError
      ? t("users.loadError")
      : "";
  const pending = createMutation.isPending;

  return (
    <main className="mx-auto my-8 max-w-[480px] font-sans">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-lg font-semibold">{t("users.title")}</h1>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1 text-sm">
            ☀️
            <AppSwitch
              checked={theme === "dark"}
              onChange={(on) => setTheme(on ? "dark" : "light")}
              aria-label={t("common.darkModeLabel")}
            />
            🌙
          </span>
          <span className="flex items-center gap-1 text-sm">
            EN
            <AppSwitch
              checked={locale === "vi"}
              onChange={(on) => void i18n.changeLanguage(on ? "vi" : "en")}
              aria-label={t("common.languageLabel")}
            />
            VI
          </span>
        </div>
      </div>
      <AppCard className="mt-4">
        <form onSubmit={onSubmit} className="flex flex-wrap gap-2">
          <AppInput name="name" placeholder={t("users.namePlaceholder")} required />
          <AppInput name="email" type="email" placeholder={t("users.emailPlaceholder")} required />
          <AppButton disabled={pending}>{t("users.add")}</AppButton>
        </form>
        {error && <p className="mt-2 text-danger-app">{error}</p>}
        <AppSearchInput
          className="mt-4 w-full"
          placeholder={t("users.searchPlaceholder")}
          onSearch={onSearch}
        />
        <div className="mt-4 flex flex-col gap-2">
          <AppTableColumnToggle table={table} label={t("users.columnsLabel")} />
          <AppTable
            table={table}
            loading={usersQuery.isPending}
            emptyMessage={search ? t("users.noResults") : t("users.noUsers")}
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <AppTableLimitSelect
              value={pagination.pageSize}
              onChange={onPageSize}
              label={t("users.limitLabel")}
            />
            <AppPagination
              pageIndex={pagination.pageIndex}
              pageCount={table.getPageCount()}
              onPageChange={(pageIndex) => setPagination((p) => ({ ...p, pageIndex }))}
              prevLabel={t("users.previousPage")}
              nextLabel={t("users.nextPage")}
            />
          </div>
        </div>
      </AppCard>

      <h2 className="mt-8 text-lg font-semibold">{t("demo.componentDemo")}</h2>
      <div className="mt-4 flex flex-col gap-4">
        <AppCard>
          <p className="text-sm font-medium">AppButton</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <AppButton>{t("demo.primary")}</AppButton>
            <AppButton variant="secondary">{t("demo.secondary")}</AppButton>
            <AppButton disabled>{t("demo.disabled")}</AppButton>
          </div>
        </AppCard>
        <AppCard>
          <p className="text-sm font-medium">AppInput</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <AppInput placeholder={t("demo.typeSomething")} />
            <AppInput placeholder={t("demo.disabled")} disabled />
          </div>
        </AppCard>
        <AppCard>
          <p className="text-sm font-medium">AppEmptyState</p>
          <div className="mt-2">
            <AppEmptyState message={t("demo.nothingHere")} />
          </div>
        </AppCard>
        <AppCard>
          <p className="text-sm font-medium">AppSkeleton</p>
          {/* Mẫu loading card: giữ khung `AppCard` thật, nội dung skeleton có kích thước theo layout sắp hiển thị. */}
          <div className="mt-2 flex items-center gap-3">
            <AppSkeleton className="size-10 rounded-full" />
            <div className="flex flex-1 flex-col gap-2">
              <AppSkeleton className="h-4 w-1/3" />
              <AppSkeleton className="h-4 w-2/3" />
            </div>
          </div>
        </AppCard>
        <AppCard>
          <p className="text-sm font-medium">AppToast</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <AppButton onClick={() => appToast.success(t("demo.toastSuccess"))}>
              {t("demo.success")}
            </AppButton>
            <AppButton onClick={() => appToast.danger(t("demo.toastDanger"))}>
              {t("demo.danger")}
            </AppButton>
            <AppButton onClick={() => appToast.warning(t("demo.toastWarning"))}>
              {t("demo.warning")}
            </AppButton>
          </div>
        </AppCard>
      </div>
      <AppToaster theme={theme} />
    </main>
  );
}
