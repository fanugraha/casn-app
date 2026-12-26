"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const MENU: {
  href: string;
  label: string;
  exact?: boolean;
  juga?: string[];
}[] = [
  { href: "/dashboard", label: "Dashboard", exact: true },
  { href: "/paket-saya", label: "Paket Saya" },
  { href: "/riwayat", label: "Riwayat", juga: ["/pembahasan"] },
  { href: "/transaksi", label: "Transaksi" },
  { href: "/profil", label: "Profil" },
];

export function NavPeserta() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navigasi peserta"
      className="-mx-1 flex items-center gap-1 overflow-x-auto px-1 sm:gap-1.5"
    >
      {MENU.map((item) => {
        const aktif =
          item.exact && pathname === item.href
            ? true
            : pathname === item.href ||
              pathname.startsWith(`${item.href}/`) ||
              (item.juga ?? []).some(
                (awalan) =>
                  pathname === awalan || pathname.startsWith(`${awalan}/`),
              );
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={aktif ? "page" : undefined}
            className={`inline-flex h-10 shrink-0 items-center rounded-lg px-2.5 text-xs font-medium transition-colors sm:px-3.5 sm:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 ${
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
