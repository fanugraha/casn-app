import { DaftarTryoutSkeleton } from "@/components/dashboard/DaftarTryoutSkeleton";

export default function DashboardLoading() {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <div className="h-8 w-56 animate-pulse rounded-control bg-neutral-100" />
        <div className="h-4 w-72 max-w-full animate-pulse rounded-control bg-neutral-100" />
      </div>
      <DaftarTryoutSkeleton />
    </div>
  );
}
