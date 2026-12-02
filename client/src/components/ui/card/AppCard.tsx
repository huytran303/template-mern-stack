import { type ReactNode } from "react";

import { cn } from "@/utils/cn";

interface AppCardProps {
  children: ReactNode;
  className?: string;
  href?: string;
}

/** Khung thẻ có viền; truyền `href` thì render thành liên kết `<a>`, nếu không thì là `<div>`. */
export function AppCard({ children, className, href }: AppCardProps) {
  const cardClassName = cn("rounded border border-border-app p-4", className);

  if (href) {
    return (
      <a href={href} className={cardClassName}>
        {children}
      </a>
    );
  }

  return <div className={cardClassName}>{children}</div>;
}
