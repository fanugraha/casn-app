"use client";

import Link from "next/link";
import { Button } from "@/components/ui-ext/Button";
import { Card } from "@/components/ui-ext/Card";

export default function AdminError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <Card className="mx-auto flex max-w-lg flex-col items-center gap-3 rounded-2xl border-neutral-200 p-8 text-center">
      <span
        aria-hidden
        className="flex size-12 items-center justify-center rounded-full bg-warning-100 text-xl font-bold text-warning-700"
      >
        !
      </span>
      <h1 className="font-display text-lg font-extrabold text-slate-800">
        Ada kendala saat memuat data
      </h1>
      <p className="max-w-sm text-sm leading-relaxed text-neutral-500">
        Data admin belum bisa dimuat. Coba lagi sebentar lagi, ya.
      </p>
      <div className="mt-1 flex flex-wrap justify-center gap-2">
        <Button type="button" onClick={reset}>
          Coba lagi
        </Button>
        <Link
          href="/admin"
          className="inline-flex h-11 items-center justify-center rounded-control bg-brand-50 px-4 text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-100"
        >
          Ke Ringkasan Admin
        </Link>
      </div>
    </Card>
  );
}
