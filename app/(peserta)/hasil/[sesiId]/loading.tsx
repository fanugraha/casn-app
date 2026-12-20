import { Skeleton } from "@/components/ui-ext/Skeleton";

export default function HasilLoading() {
  return (
    <div className="flex flex-col gap-5" role="status" aria-live="polite">
      <span className="sr-only">Memuat hasil tryout…</span>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-8 w-64 max-w-full" />
      </div>
      <Skeleton className="h-28 w-full rounded-card" />
      <div className="grid gap-3 sm:grid-cols-3">
        <Skeleton className="h-32 w-full rounded-card" />
        <Skeleton className="h-32 w-full rounded-card" />
        <Skeleton className="h-32 w-full rounded-card" />
      </div>
      <Skeleton className="h-11 w-48" />
    </div>
  );
}
