import { Card } from "@/components/ui-ext/Card";
import { Skeleton } from "@/components/ui-ext/Skeleton";

export default function StatusTransaksiLoading() {
  return (
    <div
      className="mx-auto flex w-full max-w-2xl flex-col gap-5"
      role="status"
      aria-live="polite"
    >
      <span className="sr-only">Memuat status transaksi…</span>
      <Skeleton className="h-4 w-56" />
      <Card className="flex flex-col gap-6 p-6 sm:p-8">
        <div className="flex flex-col items-center gap-3">
          <Skeleton className="size-14 rounded-full" />
          <Skeleton className="h-6 w-40 rounded-full" />
          <Skeleton className="h-8 w-64 max-w-full" />
          <Skeleton className="h-4 w-full max-w-md" />
        </div>
        <div className="flex gap-3">
          {[1, 2, 3].map((n) => (
            <Skeleton key={n} className="h-16 flex-1" />
          ))}
        </div>
        <Skeleton className="h-48 w-full" />
        <div className="flex justify-center gap-2">
          <Skeleton className="h-11 w-40" />
        </div>
      </Card>
    </div>
  );
}
