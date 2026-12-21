import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Halaman Tidak Ditemukan",
};

export default function GlobalNotFound() {
  return (
    <div className="flex min-h-full flex-1 items-center justify-center bg-brand-700 px-4 py-16">
      <div className="flex w-full max-w-md flex-col items-center gap-4 rounded-2xl bg-white p-8 text-center shadow-xl">
        <Link
          href="/"
          className="font-display text-lg font-extrabold tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 rounded-md"
        >
          <span className="text-brand-700">Tryout</span>
          <span className="text-warning-600"> SKD CPNS</span>
        </Link>
        <p className="font-display text-5xl font-extrabold text-brand-700">
          404
        </p>
        <h1 className="font-display text-xl font-extrabold text-slate-800">
          Halaman tidak ditemukan
        </h1>
        <p className="max-w-sm text-sm leading-relaxed text-neutral-500">
          Halaman atau tautan ini tidak tersedia. Mungkin sudah dihapus atau
          alamatnya salah ketik.
        </p>
        <div className="mt-1 flex flex-wrap justify-center gap-2">
          <Link
            href="/"
            className="inline-flex h-11 items-center justify-center rounded-control bg-brand-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
          >
            Ke Beranda
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex h-11 items-center justify-center rounded-control bg-brand-50 px-5 text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-100"
          >
            Ke Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
