import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PENGATURAN_CONTOH } from "@/lib/data-contoh";
import { formatRupiah, formatTanggal } from "@/lib/format";
import { Badge } from "@/components/ui-ext/Badge";
import { DaftarFitur } from "@/components/ui-ext/DaftarFitur";
import { TautanTombol } from "@/components/ui-ext/TautanTombol";
import { SitusHeader, SitusHeaderSesi } from "@/components/public/SitusHeader";
import { SitusFooter } from "@/components/public/SitusFooter";

export const metadata: Metadata = {
  title: {
    absolute: "Tryout SKD CPNS — Simulasi CAT & Pembahasan",
  },
  description:
    "Latihan SKD CPNS dengan simulasi CAT 110 soal, timer resmi 100 menit, penilaian otomatis, dan pembahasan lengkap. Coba 1 tryout gratis.",
};

const FITUR = [
  {
    judul: "Simulasi CAT realistis",
    deskripsi:
      "Kerjakan 110 soal (TWK 30, TIU 35, TKP 45) selama 100 menit dengan tampilan ujian yang nyaman di HP maupun laptop.",
  },
  {
    judul: "Timer dari server",
    deskripsi:
      "Waktu dihitung server dan tetap berjalan walau halaman di-refresh atau koneksi sempat putus.",
  },
  {
    judul: "Jawaban tidak hilang",
    deskripsi:
      "Setiap pilihan tersimpan otomatis dan berurutan. Saat offline sebentar, jawaban dikirim ulang ketika online.",
  },
  {
    judul: "Penilaian otomatis",
    deskripsi:
      "Skor TWK, TIU, TKP, dan total langsung dihitung setelah selesai, lengkap dengan perbandingan ambang batas.",
  },
  {
    judul: "Pembahasan lengkap",
    deskripsi:
      "Buka kunci jawaban dan penjelasan setiap soal untuk memahami kesalahan dan memperbaiki strategi.",
  },
  {
    judul: "Riwayat & tawaran",
    deskripsi:
      "Pantau perkembangan skor dari waktu ke waktu dan dapatkan tawaran latihan sesuai performamu.",
  },
];

const LANGKAH = [
  {
    nomor: "01",
    judul: "Daftar dan coba gratis",
    deskripsi:
      "Buat akun dengan email atau Google, lalu kerjakan 1 tryout gratis untuk melihat skor awalmu.",
  },
  {
    nomor: "02",
    judul: "Kerjakan simulasi CAT",
    deskripsi:
      "Hadapi komposisi soal resmi dengan timer 100 menit, navigasi keyboard, dan penanda soal ragu.",
  },
  {
    nomor: "03",
    judul: "Pelajari hasilnya",
    deskripsi:
      "Lihat skor per kategori, bandingkan dengan ambang batas, lalu buka pembahasan tiap soal.",
  },
];

const FAQ = [
  {
    tanya: "Apakah ada tryout gratis?",
    jawab:
      "Ada. Setiap peserta mendapat akses ke 1 tryout gratis setelah mendaftar, lengkap dengan skor dan perbandingan ambang batas.",
  },
  {
    tanya: "Bisa beli satu paket soal saja?",
    jawab:
      "Bisa. Paket 1 Tryout Rp5.000 membuka 1 tryout premium pilihan (110 soal) beserta pembahasannya sampai tanggal akhir akses. Pilih tryout yang diinginkan di dashboard lalu klik Beli 1 Paket.",
  },
  {
    tanya: "Apa yang saya dapatkan dari Paket Lengkap?",
    jawab:
      "Paket Lengkap adalah pembayaran sekali yang membuka semua tryout premium dan pembahasan lengkap sampai tanggal akhir akses yang ditetapkan.",
  },
  {
    tanya: "Bagaimana cara membayar?",
    jawab:
      "Pembayaran diproses melalui Lynk.id. Setelah membayar dengan email yang sama dengan akun kamu, status premium aktif otomatis.",
  },
  {
    tanya: "Apakah timer berhenti kalau saya tutup halaman?",
    jawab:
      "Tidak. Waktu dihitung di server, jadi tryout tetap berjalan sampai batas waktu atau sampai kamu menekan tombol selesai.",
  },
  {
    tanya: "Bisa diakses dari HP?",
    jawab:
      "Bisa. Halaman tryout dirancang mobile-first dengan grid nomor yang bisa dibuka-tutup dan tombol jawaban yang cukup besar.",
  },
];

const KOMPOSISI = [
  { label: "TWK", jumlah: 30 },
  { label: "TIU", jumlah: 35 },
  { label: "TKP", jumlah: 45 },
];

export default function Home() {
  const harga = formatRupiah(PENGATURAN_CONTOH.hargaPaket);

  return (
    <div className="flex min-h-full flex-1 flex-col bg-background">
      <Suspense fallback={<SitusHeader />}>
        <SitusHeaderSesi />
      </Suspense>

      <main id="konten-utama" tabIndex={-1} className="flex-1 outline-none">
        <section className="relative overflow-hidden border-b border-brand-700 bg-brand-600 text-white">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-24 -top-32 size-[28rem] rounded-full bg-brand-500/40 blur-3xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-40 -left-24 size-80 rounded-full bg-brand-700/50 blur-3xl"
          />
          <div className="relative mx-auto grid w-full max-w-6xl gap-10 px-4 py-16 sm:py-20 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center">
            <div className="flex flex-col items-start gap-5">
              <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-brand-50">
                Try Out · Simulasi CAT · Pembahasan Lengkap
              </span>
              <h1 className="font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl">
                Latihan SKD CPNS dengan{" "}
                <span className="text-amber-300">rasa ujian asli</span>
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-brand-100 md:text-lg">
                Hadapi 110 soal dalam 100 menit, dapatkan skor otomatis, dan
                pelajari pembahasan tiap soal supaya lebih siap di hari seleksi.
              </p>
              <div className="flex flex-wrap gap-3">
                <TautanTombol
                  href="/daftar?next=/dashboard"
                  variant="amber"
                  size="lg"
                  className="rounded-xl px-7"
                >
                  Coba tryout gratis
                </TautanTombol>
                <TautanTombol
                  href="/login"
                  variant="glass"
                  size="lg"
                  className="rounded-xl px-7"
                >
                  Sudah punya akun? Masuk
                </TautanTombol>
              </div>
              <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-white/80">
                <li>110 soal · 100 menit</li>
                <li>Penilaian otomatis</li>
                <li>Pembahasan lengkap</li>
              </ul>
            </div>

            <div
              className="relative"
              role="img"
              aria-label="Contoh tampilan tryout CAT: timer, soal nomor 12 dari 110, lima pilihan jawaban, dan grid nomor soal"
            >
              <div className="rounded-2xl border border-neutral-100 bg-background p-4 shadow-2xl">
                <div className="flex items-center justify-between gap-2 border-b border-neutral-100 pb-3">
                  <div>
                    <p className="text-xs font-medium text-neutral-500">
                      Simulasi SKD — TIU
                    </p>
                    <p className="text-sm font-semibold text-foreground">
                      Soal 12 dari 110
                    </p>
                  </div>
                  <span className="rounded-control bg-brand-50 px-3 py-1.5 font-mono text-sm font-semibold tabular-nums text-brand-700">
                    98:42
                  </span>
                </div>

                <div className="mt-4 flex flex-col gap-3">
                  <p className="text-sm leading-relaxed text-foreground">
                    Lanjutan pola bilangan berikut adalah: 3, 6, 12, 24, …
                  </p>
                  <div className="flex flex-col gap-1.5">
                    {[
                      { label: "A", teks: "30", aktif: false },
                      { label: "B", teks: "36", aktif: false },
                      { label: "C", teks: "48", aktif: true },
                      { label: "D", teks: "54", aktif: false },
                      { label: "E", teks: "60", aktif: false },
                    ].map((opsi) => (
                      <div
                        key={opsi.label}
                        className={`flex items-center gap-2.5 rounded-control border px-3 py-2 text-sm ${
                          opsi.aktif
                            ? "border-brand-600 bg-brand-50 text-brand-700"
                            : "border-neutral-100 text-neutral-500"
                        }`}
                      >
                        <span
                          className={`inline-flex size-5 items-center justify-center rounded-full text-[11px] font-semibold ${
                            opsi.aktif
                              ? "bg-brand-600 text-white"
                              : "bg-neutral-100 text-neutral-600"
                          }`}
                        >
                          {opsi.label}
                        </span>
                        {opsi.teks}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4 border-t border-neutral-100 pt-3">
                  <div className="grid grid-cols-10 gap-1">
                    {Array.from({ length: 20 }).map((_, indeks) => {
                      const nomor = indeks + 1;
                      const keadaan =
                        nomor === 12
                          ? "bg-brand-600 text-white"
                          : nomor < 12
                            ? "bg-success-50 text-success-700"
                            : "bg-neutral-100 text-neutral-600";
                      return (
                        <span
                          key={nomor}
                          className={`inline-flex aspect-square items-center justify-center rounded text-[11px] font-medium tabular-nums ${keadaan}`}
                        >
                          {nomor}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-center gap-2 text-xs text-white/75">
                <Badge tone="success">Skor otomatis</Badge>
                <Badge tone="warning">Pembahasan tiap soal</Badge>
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-neutral-100 bg-background">
          <div className="mx-auto grid w-full max-w-6xl gap-4 px-4 py-8 sm:grid-cols-3">
            <div className="rounded-2xl border border-neutral-200 p-4 text-center">
              <p className="font-display text-3xl font-extrabold tabular-nums text-brand-700">
                110
              </p>
              <p className="mt-1 text-sm text-neutral-600">soal per tryout</p>
            </div>
            <div className="rounded-2xl border border-neutral-200 p-4 text-center">
              <p className="font-display text-3xl font-extrabold tabular-nums text-brand-700">
                100
              </p>
              <p className="mt-1 text-sm text-neutral-600">menit waktu pengerjaan</p>
            </div>
            <div className="rounded-2xl border border-neutral-200 p-4 text-center">
              <p className="font-display text-3xl font-extrabold tabular-nums text-brand-700">
                3
              </p>
              <p className="mt-1 text-sm text-neutral-600">
                kategori: TWK, TIU, TKP
              </p>
            </div>
          </div>
        </section>

        <section id="fitur" className="scroll-mt-16 border-b border-neutral-100 bg-brand-50">
          <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:py-16">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl font-extrabold tracking-tight text-brand-700 sm:text-3xl">
                Semua yang kamu butuhkan untuk simulasi SKD
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                Dibangun agar terasa seperti CAT sungguhan, tanpa mengorbankan
                kenyamanan belajar di HP.
              </p>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {FITUR.map((fitur, indeks) => (
                <div
                  key={fitur.judul}
                  className="flex flex-col gap-2 rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
                >
                  <div className="flex items-baseline gap-2.5">
                    <span
                      aria-hidden
                      className="font-display text-xs font-bold text-brand-600"
                    >
                      {String(indeks + 1).padStart(2, "0")}
                    </span>
                    <h3 className="text-base font-bold text-slate-800">
                      {fitur.judul}
                    </h3>
                  </div>
                  <p className="text-sm leading-relaxed text-neutral-600">
                    {fitur.deskripsi}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="alur" className="scroll-mt-16 border-b border-neutral-100 bg-background">
          <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:py-16">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl font-extrabold tracking-tight text-brand-700 sm:text-3xl">
                Tiga langkah menuju tryout pertamamu
              </h2>
            </div>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {LANGKAH.map((langkah) => (
                <div
                  key={langkah.nomor}
                  className="flex flex-col gap-2 rounded-2xl border border-brand-100 bg-white p-5 shadow-sm"
                >
                  <span aria-hidden className="font-display text-4xl font-extrabold tabular-nums text-brand-200">
                    {langkah.nomor}
                  </span>
                  <h3 className="text-base font-bold text-slate-800">
                    {langkah.judul}
                  </h3>
                  <p className="text-sm leading-relaxed text-neutral-600">
                    {langkah.deskripsi}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="harga" className="scroll-mt-16 border-b border-neutral-100 bg-brand-50">
          <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:py-16">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="font-display text-2xl font-extrabold tracking-tight text-brand-700 sm:text-3xl">
                Mulai gratis, lanjut saat sudah siap
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                Satu tryout gratis untuk mencoba, paket 1 tryout untuk satu tryout
                pilihan, atau Paket Lengkap untuk membuka semuanya.
              </p>
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-3">
              <div className="flex flex-col gap-4 rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
                <div>
                  <Badge tone="neutral">Gratis</Badge>
                  <h3 className="mt-2 text-lg font-bold text-slate-800">
                    Mulai dari sini
                  </h3>
                  <p className="mt-1 text-sm text-neutral-500">
                    Cukup daftar untuk mencoba simulasi CAT pertama.
                  </p>
                </div>
                <p className="font-display text-4xl font-extrabold text-slate-800">Rp0</p>
                <DaftarFitur
                  className="flex-1"
                  items={[
                    "1 tryout gratis",
                    "Skor TWK, TIU, TKP + total",
                    "Perbandingan ambang batas",
                    "Riwayat pengerjaan",
                  ]}
                />
                <TautanTombol
                  href="/daftar?next=/dashboard"
                  variant="primary"
                  shape="full"
                  className="w-full"
                >
                  Coba gratis
                </TautanTombol>
              </div>

              <div className="flex flex-col gap-4 rounded-2xl border border-brand-100 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <Badge tone="brand">Per 1 Tryout</Badge>
                  <span className="text-xs text-neutral-500">Sekali bayar</span>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-800">
                    1 Paket Soal
                  </h3>
                  <p className="mt-1 text-sm text-neutral-500">
                    Pilih satu tryout premium yang kamu mau, lengkap dengan
                    pembahasannya.
                  </p>
                </div>
                <p className="font-display text-4xl font-extrabold text-brand-700">
                  {formatRupiah(PENGATURAN_CONTOH.hargaEceran)}
                </p>
                <DaftarFitur
                  className="flex-1"
                  items={[
                    "1 tryout premium pilihan (110 soal)",
                    "Pembahasan tryout tersebut",
                    "Skor & perbandingan ambang batas",
                    `Aktif sampai ${formatTanggal(PENGATURAN_CONTOH.premiumBerlakuSampai)}`,
                  ]}
                />
                <TautanTombol
                  href="/daftar?next=/dashboard"
                  variant="primary"
                  shape="full"
                  className="w-full"
                >
                  Daftar & pilih 1 tryout
                </TautanTombol>
              </div>

              <div className="relative flex flex-col gap-4 rounded-2xl border-2 border-gold-500 bg-white p-6 shadow-lg md:scale-[1.03]">
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gold-500 px-3 py-1 text-xs font-bold text-brand-900 shadow">
                  Paling lengkap
                </span>
                <div className="flex items-center justify-end gap-2">
                  <span className="text-xs text-neutral-500">
                    Sekali bayar
                  </span>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-800">
                    Paket Lengkap
                  </h3>
                  <p className="mt-1 text-sm text-neutral-500">
                    Buka semua tryout premium dan pembahasan lengkap sampai
                    tanggal akhir akses.
                  </p>
                </div>
                <p className="font-display text-4xl font-extrabold text-brand-700">{harga}</p>
                <DaftarFitur
                  className="flex-1"
                  items={[
                    "Semua tryout premium",
                    "Pembahasan seluruh soal",
                    "Riwayat & tawaran belajar",
                    `Aktif sampai ${formatTanggal(PENGATURAN_CONTOH.premiumBerlakuSampai)}`,
                  ]}
                />
                <TautanTombol
                  href="/daftar?next=/dashboard"
                  variant="primary"
                  shape="full"
                  className="w-full"
                >
                  Daftar & pilih Paket Lengkap
                </TautanTombol>
              </div>
            </div>
            <p className="mt-4 text-center text-xs text-neutral-500">
              Pembayaran aman diproses melalui Lynk.id. Gunakan email yang sama
              dengan akun agar premium aktif otomatis.{" "}
              <Link
                href="/sudah-bayar"
                className="font-semibold text-brand-700 underline underline-offset-2 hover:text-brand-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
              >
                Sudah bayar di Lynk? Lihat panduan
              </Link>
            </p>
          </div>
        </section>

        <section id="faq" className="scroll-mt-16 border-b border-neutral-100 bg-background">
          <div className="mx-auto w-full max-w-3xl px-4 py-14 sm:py-16">
            <div className="text-center">
              <h2 className="font-display text-2xl font-extrabold tracking-tight text-brand-700 sm:text-3xl">
                Pertanyaan yang sering ditanyakan
              </h2>
            </div>
            <div className="mt-8 flex flex-col gap-3">
              {FAQ.map((item) => (
                <details
                  key={item.tanya}
                  className="group rounded-2xl border border-neutral-200 bg-white shadow-sm transition-colors open:border-brand-100 open:bg-brand-50/60"
                >
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-5 py-4 text-left text-sm font-semibold text-slate-800 marker:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600">
                    <span>{item.tanya}</span>
                    <span
                      aria-hidden
                      className="text-xl leading-none text-brand-600 motion-safe:transition-transform group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <p className="px-5 pb-5 text-sm leading-relaxed text-neutral-600">
                    {item.jawab}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-brand-600">
          <div className="mx-auto flex w-full max-w-6xl flex-col items-start gap-4 px-4 py-12 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-2xl font-extrabold tracking-tight text-white">
                Siap mencoba simulasi SKD?
              </h2>
              <p className="mt-1 text-sm text-brand-100">
                Daftar sekarang dan kerjakan tryout gratis pertamamu.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/daftar?next=/dashboard"
                className="inline-flex h-12 items-center justify-center rounded-xl bg-amber-400 px-6 text-sm font-bold text-brand-900 transition-colors hover:bg-amber-300"
              >
                Daftar gratis
              </Link>
              <Link
                href="/login"
                className="inline-flex h-12 items-center justify-center rounded-xl border border-white/30 px-6 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >
                Masuk
              </Link>
            </div>
          </div>
        </section>

        <section className="border-b border-neutral-100 bg-background">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-8 sm:flex-row sm:items-center sm:justify-between">
            <p className="shrink-0 text-sm font-medium text-foreground">
              Komposisi soal SKD dalam satu tryout
            </p>
            <div className="flex w-full max-w-md flex-col gap-2">
              <div
                aria-hidden
                className="grid h-3 grid-cols-[30fr_35fr_45fr] gap-0.5 overflow-hidden rounded-full bg-neutral-100"
              >
                {KOMPOSISI.map((item) => (
                  <span key={item.label} className="h-full bg-brand-600" />
                ))}
              </div>
              <div className="grid grid-cols-[30fr_35fr_45fr] gap-0.5 text-xs text-neutral-500">
                {KOMPOSISI.map((item) => (
                  <span key={item.label} className="tabular-nums">
                    {item.label} {item.jumlah}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      <SitusFooter />
    </div>
  );
}
