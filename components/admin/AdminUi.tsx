import type { ReactNode } from "react";

export const KELAS_TOMBOL_UTAMA =
  "inline-flex h-11 items-center justify-center rounded-control bg-brand-600 px-4 text-sm font-medium text-white transition-colors hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600";
export const KELAS_TOMBOL_SEKUNDER =
  "inline-flex h-11 items-center justify-center rounded-control bg-brand-50 px-4 text-sm font-medium text-brand-700 transition-colors hover:bg-brand-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600";

export function AdminPageHeader({
  judul,
  deskripsi,
  aksi,
}: {
  judul: string;
  deskripsi?: string;
  aksi?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          {judul}
        </h1>
        {deskripsi ? (
          <p className="mt-1 max-w-2xl text-sm text-neutral-500">{deskripsi}</p>
        ) : null}
      </div>
      {aksi ? <div className="flex shrink-0 flex-wrap gap-2">{aksi}</div> : null}
    </div>
  );
}

export function StatCard({
  label,
  nilai,
  keterangan,
  tone = "netral",
}: {
  label: string;
  nilai: string | number;
  keterangan?: string;
  tone?: "netral" | "brand" | "warning" | "success";
}) {
  const warnaNilai: Record<string, string> = {
    netral: "text-foreground",
    brand: "text-brand-700",
    warning: "text-warning-700",
    success: "text-success-700",
  };

  return (
    <div className="flex flex-col gap-1 rounded-card border border-neutral-100 bg-background p-4 shadow-sm">
      <p className="text-xs font-medium text-neutral-500">{label}</p>
      <p
        className={`text-2xl font-semibold tabular-nums ${warnaNilai[tone]}`}
      >
        {nilai}
      </p>
      {keterangan ? (
        <p className="text-xs text-neutral-500">{keterangan}</p>
      ) : null}
    </div>
  );
}

export function EmptyState({
  judul,
  deskripsi,
  aksi,
}: {
  judul: string;
  deskripsi: string;
  aksi?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-card border border-neutral-100 bg-background p-8 text-center shadow-sm">
      <h2 className="text-base font-semibold text-foreground">{judul}</h2>
      <p className="max-w-sm text-sm text-neutral-500">{deskripsi}</p>
      {aksi ? <div className="mt-1 flex flex-wrap justify-center gap-2">{aksi}</div> : null}
    </div>
  );
}

export function AdminSkeleton({ baris = 5 }: { baris?: number }) {
  return (
    <div className="flex flex-col gap-4" role="status" aria-live="polite">
      <span className="sr-only">Memuat data admin…</span>
      <div className="flex flex-col gap-2">
        <div className="h-8 w-56 animate-pulse rounded-control bg-neutral-100" />
        <div className="h-4 w-80 max-w-full animate-pulse rounded-control bg-neutral-100" />
      </div>
      <div className="flex gap-2">
        {[1, 2, 3, 4].map((n) => (
          <div
            key={n}
            className="h-11 w-24 animate-pulse rounded-control bg-neutral-100"
          />
        ))}
      </div>
      <div className="flex flex-col gap-2 rounded-card border border-neutral-100 bg-background p-4 shadow-sm">
        {Array.from({ length: baris }).map((_, indeks) => (
          <div
            key={indeks}
            className="h-12 w-full animate-pulse rounded-control bg-neutral-100"
          />
        ))}
      </div>
    </div>
  );
}
