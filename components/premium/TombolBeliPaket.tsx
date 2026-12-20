"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui-ext/Button";
import { Modal } from "@/components/ui-ext/Modal";
import { formatRupiah } from "@/lib/format";

export type TombolBeliPaketProps = {
  email: string;
  checkoutUrl: string;
  harga: number | null;
};

function tautanCheckoutAman(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export function TombolBeliPaket({
  email,
  checkoutUrl,
  harga,
}: TombolBeliPaketProps) {
  const router = useRouter();
  const [terbuka, setTerbuka] = useState(false);
  const [memproses, setMemproses] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);
  const prosesRef = useRef(false);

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

  function lanjutBayar() {
    if (prosesRef.current) return;
    const tautan = tautanCheckoutAman(checkoutUrl);
    if (!tautan) {
      setGalat("Tautan pembayaran belum diatur dengan benar. Hubungi admin.");
      return;
    }

    prosesRef.current = true;
    setMemproses(true);
    setGalat(null);

    try {
      const jendela = window.open(tautan, "_blank");
      if (jendela) {
        jendela.opener = null;
        setTerbuka(false);
        router.push("/menunggu-pembayaran");
        return;
      }
      window.location.assign(tautan);
    } catch {
      prosesRef.current = false;
      setMemproses(false);
      setGalat("Tautan pembayaran tidak bisa dibuka. Coba lagi sebentar lagi.");
    }
  }

  return (
    <>
      <Button type="button" size="md" onClick={bukaModal}>
        Beli Paket Lengkap
      </Button>

      <Modal
        open={terbuka}
        onClose={tutupModal}
        title="Beli Paket Lengkap"
      >
        <div className="flex flex-col gap-4">
          <p className="text-sm text-neutral-500">
            Paket Lengkap sekali bayar, aktif sampai tanggal tetap, dan membuka
            semua tryout premium.
          </p>

          {harga !== null ? (
            <p className="text-sm text-foreground">
              Harga: <strong>{formatRupiah(harga)}</strong>
            </p>
          ) : null}

          <div className="rounded-control border border-warning-200 bg-warning-50 px-3 py-2 text-sm text-warning-700">
            <p className="font-semibold break-all">
              Bayar pakai email yang sama: {email}
            </p>
            <p className="mt-1 text-xs">
              Pembayaran dengan email lain tidak bisa dicocokkan otomatis.
            </p>
          </div>

          {galat ? (
            <p
              role="alert"
              className="rounded-control border border-danger-100 bg-danger-50 px-3 py-2 text-sm text-danger-700"
            >
              {galat}
            </p>
          ) : null}

          <div className="flex justify-end gap-2">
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
              disabled={memproses}
            >
              {memproses ? "Membuka pembayaran…" : "Lanjut ke pembayaran"}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
