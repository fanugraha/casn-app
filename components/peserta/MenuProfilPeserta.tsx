"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { keluar } from "@/lib/actions/auth";

export function MenuProfilPeserta({
  nama,
  email,
  premium,
}: {
  nama: string;
  email: string;
  premium: boolean;
}) {
  const [terbuka, setTerbuka] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const tombolRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!terbuka) return;
    function onClick(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setTerbuka(false);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setTerbuka(false);
        tombolRef.current?.focus();
      }
    }
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [terbuka]);

  const inisial = (nama.trim() || email)
    .split(" ")
    .map((kata) => kata[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="relative" ref={ref}>
      <button
        ref={tombolRef}
        type="button"
        onClick={() => setTerbuka((sebelumnya) => !sebelumnya)}
        aria-label={`Menu profil ${nama || email}`}
        aria-expanded={terbuka}
        aria-controls="menu-profil-peserta"
        className="flex min-h-10 items-center gap-2 rounded-full py-1 pl-1 pr-2 text-white transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
      >
        <span
          aria-hidden
          className="flex size-8 items-center justify-center rounded-full bg-gradient-to-br from-amber-300 to-amber-500 text-xs font-bold text-brand-900 ring-2 ring-white/20"
        >
          {inisial || "?"}
        </span>
        <span className="hidden max-w-[130px] truncate text-sm font-medium md:inline">
          {nama || email}
        </span>
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`size-4 text-white/70 transition-transform ${terbuka ? "rotate-180" : ""}`}
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {terbuka ? (
        <div
          id="menu-profil-peserta"
          className="absolute right-0 z-50 mt-2 w-60 origin-top-right overflow-hidden rounded-2xl bg-white py-1.5 text-slate-800 shadow-xl ring-1 ring-black/5 motion-safe:animate-fade-slide-up"
        >
          <div className="border-b border-neutral-100 px-4 py-3">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-sm font-bold text-brand-700">
                {nama || email}
              </p>
              <span
                className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                  premium
                    ? "bg-success-100 text-success-700"
                    : "bg-neutral-100 text-neutral-600"
                }`}
              >
                {premium ? "Premium" : "Gratis"}
              </span>
            </div>
            <p className="mt-0.5 truncate text-xs text-neutral-500">{email}</p>
          </div>

          <div className="py-1">
            {[
              { href: "/profil", label: "Profil Saya" },
              { href: "/paket-saya", label: "Paket Saya" },
              { href: "/transaksi", label: "Riwayat Transaksi" },
              { href: "/profil/password", label: "Ubah Password" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setTerbuka(false)}
                className="flex min-h-11 items-center px-4 text-sm text-neutral-700 transition-colors hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-600"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="border-t border-neutral-100 pt-1">
            <form action={keluar}>
              <button
                type="submit"
                className="flex min-h-11 w-full items-center px-4 text-sm font-medium text-danger-600 transition-colors hover:bg-danger-50 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-danger-600"
              >
                Keluar
              </button>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
