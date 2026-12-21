"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui-ext/Button";
import { Modal } from "@/components/ui-ext/Modal";
import { formatRupiah } from "@/lib/format";
import { tautanCheckoutAman } from "@/lib/checkout";
import { catatNiatEceran } from "@/lib/actions/pembayaran";

export type TombolBeliEceranProps = {
  tryoutId: string;
  judul: string;
  email: string;
  harga: number;
  checkoutUrl: string;
  className?: string;
};

export function TombolBeliEceran({
  tryoutId,
  judul,
  email,
  harga,
  checkoutUrl,
  className = "",
}: TombolBeliEceranProps) {
  const router = useRouter();
  const [terbuka, setTerbuka] = useState(false);
  const [memproses, setMemproses] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);
  const prosesRef = useRef(false);
  const tautanCheckout = tautanCheckoutAman(checkoutUrl);

  function bukaModal() {
    if (prosesRef.current) return;
    setGalat(null);
    setTerbuka(true);
  }

  function tutupModal() {
    if (memproses) return;
    setTerbuka(false);
    setGalat(null);
  }

  async function lanjutBayar() {
    if (prosesRef.current) return;
    if (!tautanCheckout) {
      setGalat(
        "Tautan pembayaran paket 1 tryout belum diatur admin. Hubungi admin dulu, ya.",
      );
      return;
    }

    prosesRef.current = true;
    setMemproses(true);
    setGalat(null);

    // Buka tab lebih dulu (masih di dalam klik) agar tidak diblokir popup blocker.
    let jendela: Window | null = null;
    try {
      jendela = window.open("about:blank", "_blank");
      if (jendela) jendela.opener = null;

      const hasil = await catatNiatEceran(tryoutId);
      if (!hasil.ok) {
        jendela?.close();
        prosesRef.current = false;
        setMemproses(false);
        setGalat(hasil.pesan);
        return;
      }

      if (hasil.status !== "ok") {
        jendela?.close();
        setTerbuka(false);
        prosesRef.current = false;
        setMemproses(false);
        router.refresh();
        return;
      }

      if (jendela) {
        jendela.location.href = tautanCheckout;
        setTerbuka(false);
        const params = new URLSearchParams({
          jenis: "satuan",
          tryout: tryoutId,
          judul,
        });
        router.push(`/menunggu-pembayaran?${params.toString()}`);
        return;
      }

      window.location.assign(tautanCheckout);
    } catch {
      jendela?.close();
      prosesRef.current = false;
      setMemproses(false);
      setGalat("Tautan pembayaran tidak bisa dibuka. Coba lagi sebentar lagi.");
    }
  }

  return (
    <>
      <Button type="button" size="md" onClick={bukaModal} className={className}>
        Beli 1 Paket {formatRupiah(harga)}
      </Button>

      <Modal
        open={terbuka}
        onClose={tutupModal}
        title="Konfirmasi Pembayaran"
      >
        <div className="flex flex-col gap-4">
          <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-neutral-500">
              Ringkasan pesanan
            </p>
            <div className="mt-2 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-bold text-slate-800">{judul}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-neutral-500">
                  1 paket soal (110 soal) + pembahasan untuk tryout ini, aktif
                  sampai tanggal akhir akses.
                </p>
              </div>
              <p className="shrink-0 font-display text-xl font-extrabold tabular-nums text-brand-700">
                {formatRupiah(harga)}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-warning-200 bg-warning-50 p-3.5 text-sm text-warning-700">
            <p className="font-semibold">Bayar pakai email yang sama</p>
            <p className="mt-1 break-all font-semibold">{email}</p>
            <p className="mt-1 text-xs">
              Paket ini hanya membuka tryout di atas. Pembayaran dengan email
              lain tidak bisa dicocokkan otomatis.
            </p>
          </div>

          <p className="text-xs leading-relaxed text-neutral-500">
            Kamu akan diarahkan ke halaman pembayaran Lynk.id di tab baru.
            Akses tryout aktif otomatis setelah pembayaran terverifikasi.
          </p>

          {!tautanCheckout ? (
            <p
              role="alert"
              className="rounded-xl border border-danger-100 bg-danger-50 px-3 py-2 text-sm text-danger-700"
            >
              Tautan pembayaran paket 1 tryout belum diatur admin. Hubungi
              admin dulu, ya.
            </p>
          ) : null}

          {galat ? (
            <p
              role="alert"
              className="rounded-xl border border-danger-100 bg-danger-50 px-3 py-2 text-sm text-danger-700"
            >
              {galat}
            </p>
          ) : null}

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="secondary"
              onClick={tutupModal}
              disabled={memproses}
            >
              Batal
            </Button>
            <Button
              type="button"
              onClick={lanjutBayar}
              loading={memproses}
              disabled={memproses || !tautanCheckout}
            >
              {memproses
                ? "Membuka pembayaran…"
                : `Lanjut bayar ${formatRupiah(harga)}`}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
