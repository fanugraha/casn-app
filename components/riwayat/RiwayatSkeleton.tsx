import { Skeleton } from "@/components/ui-ext/Skeleton";

export function RiwayatSkeleton() {
  return (
    <div className="flex flex-col gap-4" role="status" aria-live="polite">
      <span className="sr-only">Memuat riwayat pengerjaan…</span>
      <div className="flex gap-2">
        {[1, 2, 3].map((n) => (
          <Skeleton key={n} className="h-9 w-24 rounded-full" />
        ))}
      </div>
      {[1, 2, 3].map((n) => (
        <div
          key={n}
          className="flex flex-col gap-4 rounded-card border border-neutral-100 bg-background p-5 shadow-sm"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-col gap-2">
              <Skeleton className="h-5 w-60 max-w-full" />
              <Skeleton className="h-3 w-32" />
            </div>
            <Skeleton className="h-8 w-16" />
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-14 w-full" />
            ))}
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-10 w-28" />
            <Skeleton className="h-10 w-36" />
          </div>
        </div>
      ))}
    </div>
  );
}
