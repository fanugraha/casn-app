import type { ReactNode } from "react";

export function DaftarFitur({
  items,
  className = "",
}: {
  items: ReactNode[];
  className?: string;
}) {
  return (
    <ul className={`grid gap-2 text-sm text-neutral-600 ${className}`}>
      {items.map((item, indeks) => (
        <li key={indeks} className="flex items-start gap-2.5">
          <svg
            aria-hidden
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="mt-0.5 size-4 shrink-0 text-success-600"
          >
            <path d="m4.5 10.5 3.5 3.5 7.5-8" />
          </svg>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
