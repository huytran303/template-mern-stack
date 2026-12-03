interface AppEmptyStateProps {
  message: string;
}

/** Hiển thị thông báo khi không có dữ liệu. */
export function AppEmptyState({ message }: AppEmptyStateProps) {
  return <p className="text-sm text-muted-app">{message}</p>;
}
