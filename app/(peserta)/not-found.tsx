import Link from "next/link";
import { Card } from "@/components/ui-ext/Card";

export default function PesertaNotFound() {
  return (
    <Card className="flex flex-col items-center gap-3 text-center">
      <h1 className="text-lg font-semibold text-foreground">Halaman tidak ditemukan</h1>
      <p className="max-w-sm text-sm text-neutral-500">
        Halaman atau sesi tryout ini tidak tersedia. Mungkin sudah dihapus atau tautannya salah.
      </p>
      <Link
        href="/dashboard"
        className="inline-flex h-11 items-center justify-center rounded-control bg-brand-600 px-4 text-sm font-medium text-white hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
      >
        Kembali ke dashboard
      </Link>
    </Card>
  );
}
