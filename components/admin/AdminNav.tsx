"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const MENU = [
  { href: "/admin", label: "Ringkasan", exact: true },
  { href: "/admin/soal", label: "Soal" },
  { href: "/admin/tryout", label: "Tryout" },
  { href: "/admin/transaksi", label: "Transaksi" },
  { href: "/admin/user", label: "User" },
  { href: "/admin/pengaturan", label: "Pengaturan" },
];

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Menu admin"
      className="-mx-1 flex items-center gap-1.5 overflow-x-auto px-1"
    >
      {MENU.map((item) => {
        const aktif = item.exact
          ? pathname === item.href
          : pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={aktif ? "page" : undefined}
            className={`inline-flex h-10 shrink-0 items-center rounded-lg px-3.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 ${
              aktif
                ? "bg-amber-400/15 text-amber-300"
                : "text-white/75 hover:bg-white/10 hover:text-white"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
