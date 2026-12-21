"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui-ext/Button";
import { Card } from "@/components/ui-ext/Card";
import { Input } from "@/components/ui-ext/Input";
import { Toast } from "@/components/ui-ext/Toast";
import { RingkasanGalat } from "@/components/ui-ext/RingkasanGalat";
import { formatRupiah, formatTanggalWaktu } from "@/lib/format";
import { simpanPengaturan } from "@/lib/actions/pengaturan";

export type NilaiPengaturan = {
  ambangTwk: number;
  ambangTiu: number;
  ambangTkp: number;
  hargaPaket: number;
  hargaEceran: number;
  premiumBerlakuSampai: string;
  updatedAt: string;
};

function keTanggalInput(iso: string): string {
  return iso.slice(0, 10);
}

export function FormPengaturan({ awal }: { awal: NilaiPengaturan }) {
  const router = useRouter();
  const [ambangTwk, setAmbangTwk] = useState(String(awal.ambangTwk));
  const [ambangTiu, setAmbangTiu] = useState(String(awal.ambangTiu));
  const [ambangTkp, setAmbangTkp] = useState(String(awal.ambangTkp));
  const [hargaPaket, setHargaPaket] = useState(String(awal.hargaPaket));
  const [hargaEceran, setHargaEceran] = useState(String(awal.hargaEceran));
  const [berlakuSampai, setBerlakuSampai] = useState(
    keTanggalInput(awal.premiumBerlakuSampai),
  );
  const [galat, setGalat] = useState<string | null>(null);
  const [menyimpan, setMenyimpan] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  async function kirim(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (menyimpan) return;
    setGalat(null);

    const twk = Number(ambangTwk);
    const tiu = Number(ambangTiu);
    const tkp = Number(ambangTkp);
    const harga = Number(hargaPaket);
    const hargaEceranAngka = Number(hargaEceran);

    if (
      !Number.isInteger(twk) ||
      !Number.isInteger(tiu) ||
      !Number.isInteger(tkp) ||
      twk < 0 ||
      tiu < 0 ||
      tkp < 0
    ) {
      setGalat("Ambang batas harus bilangan bulat minimal 0.");
      return;
    }
    if (!Number.isFinite(harga) || harga < 0) {
      setGalat("Harga paket harus angka minimal 0.");
      return;
    }
    if (!Number.isFinite(hargaEceranAngka) || hargaEceranAngka < 0) {
      setGalat("Harga 1 paket soal harus angka minimal 0.");
      return;
    }
    if (!berlakuSampai) {
      setGalat("Tanggal akhir akses premium wajib diisi.");
      return;
    }

    setMenyimpan(true);
    try {
      const hasil = await simpanPengaturan({
        ambangTwk: twk,
        ambangTiu: tiu,
        ambangTkp: tkp,
        hargaPaket: harga,
        hargaEceran: hargaEceranAngka,
        premiumBerlakuSampai: berlakuSampai,
        updatedAt: awal.updatedAt,
      });
      setMenyimpan(false);
      if (!hasil.ok) {
        setGalat(hasil.pesan);
        if (hasil.konflik) router.refresh();
        return;
      }
      if (timerRef.current) clearTimeout(timerRef.current);
      setToast(hasil.pesan);
      router.refresh();
      timerRef.current = setTimeout(() => setToast(null), 3000);
    } catch {
      setMenyimpan(false);
      setGalat("Koneksi bermasalah saat menyimpan pengaturan. Coba lagi.");
    }
  }

  return (
    <form onSubmit={kirim} className="flex flex-col gap-5" noValidate>
      {toast ? <Toast pesan={toast} tone="success" /> : null}

      <input type="hidden" name="updatedAt" value={awal.updatedAt} />

      <div className="flex flex-col gap-1 rounded-control border border-brand-100 bg-brand-50/50 px-4 py-3 text-sm">
        <p className="text-brand-700">
          Terakhir diubah{" "}
          <strong>{formatTanggalWaktu(awal.updatedAt)}</strong>.
        </p>
        <p className="text-xs text-neutral-500">
          Jika admin lain menyimpan perubahan lebih dulu, penyimpanan akan
          ditolak dan kamu diminta memuat ulang halaman.
        </p>
      </div>

      {galat ? <RingkasanGalat key={galat} pesan={galat} /> : null}

      <Card className="flex flex-col gap-4">
        <div>
          <h2 className="text-base font-semibold text-foreground">
            Ambang batas kelulusan
          </h2>
          <p className="mt-1 text-sm text-neutral-500">
            Peserta dinyatakan lulus bila skor setiap kategori memenuhi ambang
            batas berikut.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <Input
            label="Ambang TWK"
            name="ambangTwk"
            type="number"
            min={0}
            value={ambangTwk}
            onChange={(event) => setAmbangTwk(event.target.value)}
          />
          <Input
            label="Ambang TIU"
            name="ambangTiu"
            type="number"
            min={0}
            value={ambangTiu}
            onChange={(event) => setAmbangTiu(event.target.value)}
          />
          <Input
            label="Ambang TKP"
            name="ambangTkp"
            type="number"
            min={0}
            value={ambangTkp}
            onChange={(event) => setAmbangTkp(event.target.value)}
          />
        </div>
      </Card>

      <Card className="flex flex-col gap-4">
        <div>
          <h2 className="text-base font-semibold text-foreground">
            Paket berbayar
          </h2>
          <p className="mt-1 text-sm text-neutral-500">
            Harga Paket Lengkap (semua tryout premium), harga 1 paket soal (1
            tryout premium + pembahasan), dan tanggal akhir akses.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="flex flex-col gap-1.5">
            <Input
              label="Harga Paket Lengkap (Rp)"
              name="hargaPaket"
              type="number"
              min={0}
              step={1000}
              value={hargaPaket}
              onChange={(event) => setHargaPaket(event.target.value)}
            />
            <p className="text-xs text-neutral-500">
              Tampil di dashboard:{" "}
              <strong>{formatRupiah(Number(hargaPaket) || 0)}</strong>
            </p>
          </div>
          <div className="flex flex-col gap-1.5">
            <Input
              label="Harga 1 Paket Soal (Rp)"
              name="hargaEceran"
              type="number"
              min={0}
              step={500}
              value={hargaEceran}
              onChange={(event) => setHargaEceran(event.target.value)}
            />
            <p className="text-xs text-neutral-500">
              1 paket soal:{" "}
              <strong>{formatRupiah(Number(hargaEceran) || 0)}</strong>
            </p>
          </div>
          <Input
            label="Akses berbayar sampai"
            name="premiumBerlakuSampai"
            type="date"
            value={berlakuSampai}
            onChange={(event) => setBerlakuSampai(event.target.value)}
          />
        </div>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" loading={menyimpan} disabled={menyimpan}>
          {menyimpan ? "Menyimpan…" : "Simpan pengaturan"}
        </Button>
      </div>
    </form>
  );
}
