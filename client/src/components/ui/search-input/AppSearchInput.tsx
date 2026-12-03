import { useEffect, useState, type InputHTMLAttributes } from "react";

import { AppInput } from "@/components/ui/input/AppInput";

interface AppSearchInputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "value" | "onChange" | "type"
> {
  /** Được gọi với giá trị đã `trim`, có debounce. Phải ổn định về tham chiếu (ví dụ setter của `useState`). */
  onSearch: (value: string) => void;
  delayMs?: number;
}

/**
 * Ô tìm kiếm có debounce: chỉ gọi `onSearch` khi người dùng ngừng gõ đủ `delayMs` mili giây.
 *
 * Vì sao: `onSearch` nằm trong dependency của effect, nên một hàm mới sau mỗi lần render sẽ reset
 * timer và khiến `onSearch` bị gọi lặp lại.
 *
 * Lúc mount vẫn gọi `onSearch("")` một lần sau `delayMs`.
 */
export function AppSearchInput({ onSearch, delayMs = 300, ...props }: AppSearchInputProps) {
  const [value, setValue] = useState("");

  useEffect(() => {
    const id = setTimeout(() => onSearch(value.trim()), delayMs);
    return () => clearTimeout(id);
  }, [value, delayMs, onSearch]);

  return (
    <AppInput type="search" value={value} onChange={(e) => setValue(e.target.value)} {...props} />
  );
}
