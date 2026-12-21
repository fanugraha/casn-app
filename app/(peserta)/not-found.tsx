import Link from "next/link";
import { Card } from "@/components/ui-ext/Card";

export default function PesertaNotFound() {
  return (
    <Card className="mx-auto flex max-w-lg flex-col items-center gap-3 rounded-2xl border-neutral-200 p-8 text-center">
      <p className="font-display text-4xl font-extrabold text-brand-200">
        404
      </p>
      <h1 className="font-display text-lg font-extrabold text-slate-800">
        Halaman tidak ditemukan
      </h1>
      <p className="max-w-sm text-sm leading-relaxed text-neutral-500">
        Halaman atau sesi tryout ini tidak tersedia. Mungkin sudah dihapus atau
        tautannya salah.
      </p>
      <Link
        href="/dashboard"
        className="mt-1 inline-flex h-11 items-center justify-center rounded-control bg-brand-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
      >
        Kembali ke dashboard
      </Link>
    </Card>
  );
}
