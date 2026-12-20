import type { HTMLAttributes } from "react";

export function Card({
  className = "",
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`rounded-card border border-neutral-100 bg-background p-5 shadow-sm ${className}`}
      {...props}
    />
  );
}
