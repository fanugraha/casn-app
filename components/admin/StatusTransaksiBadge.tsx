import { Badge } from "@/components/ui-ext/Badge";
import type { TransaksiContoh } from "@/lib/data-contoh";

const LABEL: Record<TransaksiContoh["status"], string> = {
  diterapkan: "Diterapkan",
  pending_user: "Menunggu daftar",
  perlu_cek: "Perlu cek",
};

const TONE: Record<
  TransaksiContoh["status"],
  "success" | "brand" | "warning"
> = {
  diterapkan: "success",
  pending_user: "brand",
  perlu_cek: "warning",
};

export function StatusTransaksiBadge({
  status,
}: {
  status: TransaksiContoh["status"];
}) {
  return <Badge tone={TONE[status]}>{LABEL[status]}</Badge>;
}
