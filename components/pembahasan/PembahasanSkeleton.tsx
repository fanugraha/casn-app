import { Skeleton } from "@/components/ui-ext/Skeleton";

export function PembahasanSkeleton() {
  return (
    <div className="flex flex-col gap-5" role="status" aria-live="polite">
      <span className="sr-only">Memuat pembahasan…</span>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-8 w-72 max-w-full" />
        <Skeleton className="h-3 w-48" />
      </div>
      <div className="grid gap-5 lg:grid-cols-[260px_minmax(0,1fr)]">
        <Skeleton className="h-64 w-full" />
        <div className="flex flex-col gap-3">
          <Skeleton className="h-9 w-56 rounded-full" />
          <div className="flex flex-col gap-3 rounded-card border border-neutral-100 bg-background p-5 shadow-sm">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            {[1, 2, 3, 4].map((n) => (
              <Skeleton key={n} className="h-12 w-full" />
            ))}
            <Skeleton className="h-20 w-full" />
          </div>
        </div>
      </div>
    </div>
  );
}
