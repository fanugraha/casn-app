import type { Metadata } from "next";
import Link from "next/link";
import { Card } from "@/components/ui-ext/Card";

export const metadata: Metadata = {
  title: "Kebijakan Refund",
  description:
    "Kebijakan pengembalian dana untuk Paket Lengkap Tryout SKD CPNS.",
};

const BAGIAN = [
  {
    judul: "Kapan refund dapat diajukan",
    poin: [
      "Pembayaran berhasil di Lynk.id tetapi akses Paket Lengkap tidak aktif dalam 1×24 jam setelah verifikasi.",
      "Terjadi pembayaran ganda untuk akun atau pesanan yang sama dan kelebihan pembayaran tidak dapat diselesaikan.",
      "Layanan mengalami gangguan teknis berkepanjangan sehingga paket tidak dapat digunakan sebagaimana mestinya.",
    ],
  },
  {
    judul: "Kapan refund tidak berlaku",
    poin: [
      "Akun sudah menggunakan akses premium dan pembahasan secara signifikan.",
      "Pembayaran dilakukan dengan email yang berbeda dari akun sehingga pembeli tidak dapat diverifikasi.",
      "Permintaan di luar periode yang ditentukan atau tidak menyertakan bukti pembayaran.",
    ],
  },
  {
    judul: "Cara mengajukan",
    poin: [
      "Kirim permintaan melalui halaman Kontak dengan menyertakan email akun, Ref ID atau message ID Lynk, dan tanggal pembayaran.",
      "Tim kami akan memeriksa status transaksi terlebih dahulu. Bila akses belum aktif, kami utamakan aktivasi atau perbaikan akses.",
      "Refund yang disetujui diproses ke rekening/metode pembayaran asal dalam 7 hari kerja setelah pengajuan disetujui.",
    ],
  },
];

export default function RefundPage() {
  return (
    <div className="w-full max-w-3xl">
      <article className="flex flex-col gap-5">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-brand-700 sm:text-3xl">
            Kebijakan Refund
          </h1>
          <p className="mt-1 text-xs text-neutral-500">
            Terakhir diperbarui: 20 Desember 2026
          </p>
        </div>

        <Card className="flex flex-col gap-5">
          <p className="text-sm leading-relaxed text-neutral-500">
            Kebijakan ini menjelaskan pengembalian dana untuk pembelian{" "}
            <strong className="font-medium text-foreground">Paket Lengkap</strong>{" "}
            yang dibayar melalui Lynk.id. Kami berkomitmen membantu bila akses
            premium belum sesuai.
          </p>

          {BAGIAN.map((bagian) => (
            <section key={bagian.judul} className="flex flex-col gap-2">
              <h2 className="font-display text-base font-bold text-slate-800">
                {bagian.judul}
              </h2>
              <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm leading-relaxed text-neutral-500">
                {bagian.poin.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          ))}

          <div className="rounded-control bg-brand-50 px-4 py-3 text-sm text-brand-700">
            Perlu bantuan pembayaran?{" "}
            <Link
              href="/kontak"
              className="font-semibold underline underline-offset-2 hover:text-brand-600"
            >
              Hubungi kami melalui halaman Kontak
            </Link>
            .
          </div>
        </Card>
      </article>
    </div>
  );
}
