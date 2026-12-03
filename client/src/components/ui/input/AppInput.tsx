import { type InputHTMLAttributes } from "react";

import { cn } from "@/utils/cn";

/** Ô nhập liệu chuẩn của app; nhận mọi thuộc tính của `<input>`. */
export function AppInput({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input className={cn("rounded border border-border-app px-2 py-1", className)} {...props} />
  );
}
