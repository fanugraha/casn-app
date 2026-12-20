import { Skeleton } from "@/components/ui-ext/Skeleton";

export default function MenungguPembayaranLoading() {
  return (
    <div className="flex flex-col gap-4" role="status" aria-live="polite">
      <span className="sr-only">Memuat halaman pembayaran…</span>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-5 w-40 rounded-full" />
        <Skeleton className="h-8 w-96 max-w-full" />
        <Skeleton className="h-4 w-72 max-w-full" />
      </div>
      <div className="flex flex-col gap-3 rounded-card border border-neutral-100 bg-background p-5 shadow-sm">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-4 w-2/3" />
        <div className="flex gap-2">
          <Skeleton className="h-11 w-52" />
          <Skeleton className="h-11 w-40" />
        </div>
      </div>
    </div>
  );
}
