export function RiwayatTransaksiSkeleton() {
  return (
    <div
      className="animate-pulse flex flex-col gap-6"
      role="status"
      aria-live="polite"
    >
      <span className="sr-only">Memuat riwayat transaksi…</span>
      <div className="rounded-2xl bg-neutral-200 px-5 py-6 sm:px-7">
        <div className="mb-2 h-8 w-56 max-w-full rounded bg-neutral-300" />
        <div className="mb-5 h-4 w-72 max-w-full rounded bg-neutral-300" />
        <div className="flex flex-wrap gap-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-12 w-40 rounded-xl bg-neutral-300" />
          ))}
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="h-9 w-28 rounded-full bg-neutral-100" />
        ))}
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        {[1, 2, 3, 4].map((n) => (
          <div
            key={n}
            className="h-40 rounded-2xl border border-neutral-200 bg-white"
          />
        ))}
      </div>
    </div>
  );
}
