import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Ghép class gốc với các class ghi đè có điều kiện; xung đột Tailwind (ví dụ hai `px-*`) được giải
 * quyết theo class đứng sau — không bao giờ bật/tắt hai class đối nghịch theo `cond`/`!cond`.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
