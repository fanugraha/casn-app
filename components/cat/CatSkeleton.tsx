import { Skeleton } from "@/components/ui-ext/Skeleton";

export function CatSkeleton() {
  return (
    <div className="flex flex-col gap-4" role="status" aria-live="polite">
      <span className="sr-only">Memuat soal tryout…</span>
      <div className="flex items-center justify-between gap-3 border-b border-neutral-100 pb-3">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-3 w-32" />
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className="h-9 w-20" />
          <Skeleton className="h-9 w-20" />
        </div>
      </div>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_240px]">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-4 rounded-card border border-neutral-100 bg-background p-5 shadow-sm">
            <div className="flex items-center gap-2">
              <Skeleton className="h-5 w-12 rounded-full" />
              <Skeleton className="h-4 w-20" />
            </div>
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <div className="flex flex-col gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <Skeleton key={n} className="h-12 w-full" />
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between">
            <Skeleton className="h-11 w-28" />
            <Skeleton className="h-11 w-28" />
          </div>
        </div>
        <div className="hidden lg:block">
          <div className="rounded-card border border-neutral-100 bg-background p-5 shadow-sm">
            <Skeleton className="mb-3 h-4 w-24" />
            <div className="grid grid-cols-6 gap-1.5">
              {Array.from({ length: 24 }, (_, i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
