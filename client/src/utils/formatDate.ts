import type { Locale } from "../i18n";

// Nguồn sự thật duy nhất cho cách app hiển thị timestamp từ backend.
const DATE_FORMAT: Intl.DateTimeFormatOptions = {
  dateStyle: "medium",
  timeStyle: "short",
};

/** Định dạng timestamp theo locale (ngày kiểu `medium`, giờ kiểu `short`). */
export function formatDate(value: string | number | Date, locale: Locale): string {
  return new Intl.DateTimeFormat(locale, DATE_FORMAT).format(new Date(value));
}
