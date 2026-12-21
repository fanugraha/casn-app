import Link from "next/link";
import { Badge } from "@/components/ui-ext/Badge";
import { Card } from "@/components/ui-ext/Card";

export function PembahasanTerkunci() {
  return (
    <Card className="mx-auto flex max-w-md flex-col items-center gap-3 text-center">
      <Badge tone="warning">Khusus peserta berbayar</Badge>
      <h1 className="text-lg font-semibold text-foreground">
        Pembahasan tersedia untuk peserta berbayar
      </h1>
      <p className="text-sm text-neutral-500">
        Buka pembahasan lengkap dengan Paket Lengkap, atau beli 1 paket soal
        untuk tryout ini saja dari dashboard.
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        <Link
          href="/dashboard#paket-lengkap"
          className="inline-flex h-10 items-center justify-center rounded-control bg-brand-600 px-4 text-sm font-medium text-white hover:bg-brand-700"
        >
          Lihat Paket Lengkap
        </Link>
        <Link
          href="/dashboard"
          className="inline-flex h-10 items-center justify-center rounded-control bg-brand-50 px-4 text-sm font-medium text-brand-700 hover:bg-brand-100"
        >
          Kembali ke dashboard
        </Link>
      </div>
    </Card>
  );
}
