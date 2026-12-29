import type { Metadata } from "next";
import Link from "next/link";
import { Card } from "@/components/ui-ext/Card";
import { TautanTombol } from "@/components/ui-ext/TautanTombol";

export const metadata: Metadata = {
  title: "Sudah Bayar di Lynk?",
  description:
    "Panduan mengaktifkan akses Tryout SKD CPNS setelah membayar melalui Lynk.id: masuk atau daftar dengan email yang sama.",
};

const LANGKAH = [
  {
    judul: "Cek email yang dipakai saat membayar",
    isi: "Akses dicocokkan dari email pembayaran di Lynk.id. Pastikan kamu ingat email tersebut; harus sama persis dengan email akun website.",
  },
  {
    judul: "Aktifkan dengan Google atau Email + Ref ID",
    isi: "Buka halaman Aktivasi Pembelian Lynk. Paling cepat klik Lanjut dengan Google memakai email yang sama saat membayar. Kalau memakai email non-Google, masukkan email + Ref ID dari struk/email Lynk.id. Tidak perlu password.",
  },
  {
    judul: "Atau masuk dengan akun yang sudah ada",
    isi: "Kalau sudah punya akun website ini, kamu bisa masuk seperti biasa dengan email yang sama (termasuk tombol Google). Daftar akun baru juga boleh, asal emailnya sama dengan email pembayaran.",
  },
  {
    judul: "Buka dashboard",
    isi: "Setelah masuk, akses Paket Lengkap aktif otomatis. Untuk 1 Paket Soal, pilih tryout saat aktivasi atau dari dashboard sebelum membayar agar tryoutnya tercatat.",
  },
];

export default function SudahBayarPage() {
  return (
    <div className="w-full max-w-3xl">
      <div className="flex flex-col gap-5">
        <header className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-700 via-brand-600 to-brand-700 p-6 text-white shadow-sm sm:p-8">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-white/10 blur-3xl"
          />
          <div className="relative">
            <span className="inline-flex items-center rounded-full bg-amber-400 px-3 py-1 text-xs font-bold text-brand-900">
              Setelah pembayaran Lynk.id
            </span>
            <h1 className="mt-3 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              Sudah bayar di Lynk.id? Ini langkah berikutnya
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-brand-100">
              Tidak perlu membayar ulang. Akses diaktifkan dari email yang kamu
              pakai saat membayar.
            </p>
          </div>
        </header>

        <Card className="flex flex-col gap-5 p-6 sm:p-8">
          <ol className="flex flex-col gap-4">
            {LANGKAH.map((langkah, indeks) => (
              <li key={langkah.judul} className="flex items-start gap-3.5">
                <span
                  aria-hidden
                  className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-50 font-display text-sm font-extrabold text-brand-700"
                >
                  {indeks + 1}
                </span>
                <div>
                  <h2 className="text-sm font-bold text-slate-800 sm:text-base">
                    {langkah.judul}
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-neutral-600">
                    {langkah.isi}
                  </p>
                </div>
              </li>
            ))}
          </ol>

          <div className="rounded-control border border-warning-200 bg-warning-50 p-4 text-sm text-warning-700">
            <p className="font-semibold">
              Penting: email pembayaran harus sama dengan email akun
            </p>
            <p className="mt-1 text-xs leading-relaxed">
              Kalau email berbeda, akses tidak bisa dicocokkan otomatis dan
              perlu dicek admin. Untuk bantuan akun atau email yang salah,
              hubungi{" "}
              <Link
                href="/kontak"
                className="font-semibold underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-warning-700"
              >
                halaman Kontak
              </Link>{" "}
              dengan menyertakan email akun dan Ref ID pembayaran.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <TautanTombol href="/aktivasi" size="lg">
              Aktivasi tanpa password
            </TautanTombol>
            <TautanTombol
              href="/login?next=/dashboard"
              variant="secondary"
              size="lg"
            >
              Masuk dengan password
            </TautanTombol>
          </div>

          <p className="text-xs text-neutral-500">
            Belum punya akun?{" "}
            <Link
              href="/daftar?next=/dashboard"
              className="font-semibold text-brand-700 underline underline-offset-2 hover:text-brand-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
            >
              Daftar dengan email yang sama
            </Link>{" "}
            atau langsung{" "}
            <Link
              href="/aktivasi"
              className="font-semibold text-brand-700 underline underline-offset-2 hover:text-brand-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
            >
              aktivasi lewat email
            </Link>
            .
          </p>
        </Card>

        <Card className="flex flex-col gap-2 border-brand-100 bg-brand-50/60">
          <h2 className="text-sm font-bold text-brand-700">
            Membeli 1 Paket Soal langsung di Lynk.id?
          </h2>
          <p className="text-xs leading-relaxed text-neutral-600">
            Setelah aktivasi lewat email, kamu akan diminta memilih satu tryout
            premium yang ingin dibuka (satu paket = satu tryout). Kalau mau
            memilih dari awal, mulai dari dashboard → pilih tryout → tombol Beli
            1 Paket. Bingung atau email pembayaran berbeda? Hubungi{" "}
            <Link
              href="/kontak"
              className="font-semibold text-brand-700 underline underline-offset-2 hover:text-brand-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
            >
              Kontak
            </Link>{" "}
            dengan email akun dan Ref ID.
          </p>
        </Card>
      </div>
    </div>
  );
}
