import type { Metadata } from "next";
import { Card } from "@/components/ui-ext/Card";
import { FormKontak } from "@/components/public/FormKontak";

export const metadata: Metadata = {
  title: "Kontak",
  description:
    "Hubungi tim Tryout SKD CPNS untuk pertanyaan, kendala pembayaran, atau refund.",
};

export default function KontakPage() {
  return (
    <div className="w-full max-w-4xl">
      <div className="flex flex-col gap-5">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-brand-700 sm:text-3xl">
            Kontak
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-neutral-600">
            Ada pertanyaan tentang tryout, pembayaran, atau refund? Kirim pesan
            lewat formulir di bawah.
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-start">
          <Card>
            <FormKontak />
          </Card>

          <div className="flex flex-col gap-3">
            <Card className="flex flex-col gap-2 bg-brand-50/40">
              <h2 className="text-sm font-semibold text-foreground">
                Sebelum mengirim
              </h2>
              <ul className="flex list-disc flex-col gap-1.5 pl-4 text-xs leading-relaxed text-neutral-500">
                <li>
                  Untuk kendala pembayaran, sertakan email akun dan Ref ID atau
                  message ID dari Lynk.
                </li>
                <li>
                  Cek dulu halaman Kebijakan Refund untuk syarat pengajuan.
                </li>
                <li>
                  Balasan dikirim ke email yang kamu isi, biasanya dalam 1×24
                  jam pada hari kerja.
                </li>
              </ul>
            </Card>
            <Card className="flex flex-col gap-2">
              <h2 className="text-sm font-semibold text-foreground">
                Jam layanan
              </h2>
              <p className="text-xs leading-relaxed text-neutral-500">
                Senin–Jumat, 08.00–20.00 WIB
                <br />
                Sabtu, 09.00–15.00 WIB
              </p>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
