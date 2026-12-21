import { Skeleton } from "@/components/ui-ext/Skeleton";

export function DaftarTryoutSkeleton() {
  return (
    <>
      <span className="sr-only" role="status" aria-live="polite">
        Memuat daftar tryout…
      </span>
      {[1, 2, 3].map((n) => (
        <div
          key={n}
          className="flex h-full flex-col gap-3 rounded-card border border-neutral-100 bg-background p-5 shadow-sm"
        >
          <div className="flex flex-1 flex-col gap-2">
            <div className="flex items-center gap-2">
              <Skeleton className="h-5 w-44" />
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
            <Skeleton className="h-4 w-full max-w-sm" />
            <Skeleton className="h-3 w-28" />
          </div>
          <Skeleton className="h-11 w-full" />
        </div>
      ))}
    </>
  );
}
