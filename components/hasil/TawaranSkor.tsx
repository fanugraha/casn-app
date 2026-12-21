import Link from "next/link";
import { Badge } from "@/components/ui-ext/Badge";
import { Card } from "@/components/ui-ext/Card";

export function TawaranSkor({
  lulus,
  skorTotal,
  totalAmbang,
  kurang,
}: {
  lulus: boolean;
  skorTotal: number;
  totalAmbang: number;
  kurang: { label: string; selisih: number }[];
}) {
  return (
    <Card
      id="tawaran"
      className="flex flex-col gap-4 border-brand-100 bg-gradient-to-br from-brand-50 to-orange-50 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex min-w-0 flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="brand">Tawaran untuk kamu</Badge>
          <Badge tone="warning">Khusus non-premium</Badge>
        </div>
        <h2 className="text-base font-semibold text-foreground">
          {lulus
            ? "Skor kamu sudah melewati ambang batas!"
            : "Sedikit lagi menuju ambang batas"}
        </h2>
        <p className="text-sm text-neutral-500">
          {lulus
            ? `Skor total ${skorTotal} dari ambang ${totalAmbang}. Buka pembahasan lengkap dan tryout premium untuk menjaga performa.`
            : `Skor total ${skorTotal}, kurang ${kurang
                .map((item) => `${item.label} ${item.selisih}`)
                .join(", ")} dari ambang ${totalAmbang}. Buka pembahasan dan latihan tambahan dengan Paket Lengkap.`}
        </p>
      </div>
      <div className="shrink-0">
        <Link
          href="/dashboard#paket-lengkap"
          className="inline-flex h-11 items-center justify-center rounded-control bg-brand-600 px-4 text-sm font-medium text-white transition-colors hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
        >
          Lihat Paket Lengkap
        </Link>
      </div>
    </Card>
  );
}
