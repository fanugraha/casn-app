"use client";

import Link from "next/link";
import { Button } from "@/components/ui-ext/Button";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-full flex-1 items-center justify-center bg-neutral-50 px-4 py-16">
      <div className="flex w-full max-w-md flex-col items-center gap-4 rounded-2xl border border-neutral-200 bg-white p-8 text-center shadow-sm">
        <span
          aria-hidden
          className="flex size-14 items-center justify-center rounded-full bg-warning-100 text-2xl font-bold text-warning-700"
        >
          !
        </span>
        <h1 className="font-display text-xl font-extrabold text-slate-800">
          Ada kendala saat memuat halaman
        </h1>
        <p className="max-w-sm text-sm leading-relaxed text-neutral-500">
          Halaman ini belum bisa ditampilkan. Coba muat ulang sebentar lagi, ya.
        </p>
        <div className="mt-1 flex flex-wrap justify-center gap-2">
          <Button type="button" onClick={reset}>
            Coba lagi
          </Button>
          <Link
            href="/"
            className="inline-flex h-11 items-center justify-center rounded-control bg-brand-50 px-4 text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-100"
          >
            Ke Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}
