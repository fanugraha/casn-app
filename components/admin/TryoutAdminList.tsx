"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  DAFTAR_TRYOUT_ADMIN_CONTOH,
  type TryoutAdminContoh,
} from "@/lib/data-contoh";
import { formatTanggalWaktu } from "@/lib/format";
import { buatTryout } from "@/lib/actions/tryout";
import { Badge } from "@/components/ui-ext/Badge";
import { Button } from "@/components/ui-ext/Button";
import { Card } from "@/components/ui-ext/Card";
import { Input } from "@/components/ui-ext/Input";
import { Modal } from "@/components/ui-ext/Modal";
import { Textarea } from "@/components/ui-ext/Textarea";
import { Toast } from "@/components/ui-ext/Toast";
import { EmptyState } from "@/components/admin/AdminUi";

export function TryoutAdminList({
  daftar = DAFTAR_TRYOUT_ADMIN_CONTOH,
}: {
  daftar?: TryoutAdminContoh[];
}) {
  const router = useRouter();
  const [modalBuka, setModalBuka] = useState(false);
  const [judul, setJudul] = useState("");
  const [deskripsi, setDeskripsi] = useState("");
  const [durasi, setDurasi] = useState("100");
  const [gratis, setGratis] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);
  const [menyimpan, setMenyimpan] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function bukaModal() {
    setGalat(null);
    setJudul("");
    setDeskripsi("");
    setDurasi("100");
    setGratis(false);
    setModalBuka(true);
  }

  async function simpan(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (menyimpan) return;
    setGalat(null);

    if (!judul.trim()) {
      setGalat("Judul tryout wajib diisi.");
      return;
    }
    const durasiAngka = Number(durasi);
    if (!Number.isInteger(durasiAngka) || durasiAngka < 1) {
      setGalat("Durasi harus bilangan bulat minimal 1 menit.");
      return;
    }

    setMenyimpan(true);
    try {
      const hasil = await buatTryout({
        judul,
        deskripsi,
        durasiMenit: durasiAngka,
        gratis,
      });
      setMenyimpan(false);
      if (!hasil.ok) {
        setGalat(hasil.pesan);
        return;
      }
      setModalBuka(false);
      if (timerRef.current) clearTimeout(timerRef.current);
      setToast(hasil.pesan);
      router.refresh();
      timerRef.current = setTimeout(() => setToast(null), 3500);
    } catch {
      setMenyimpan(false);
      setGalat("Koneksi bermasalah saat membuat tryout. Coba lagi.");
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {toast ? <Toast pesan={toast} tone="success" /> : null}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-neutral-500">
          {daftar.length} tryout terdaftar
        </p>
        <Button type="button" onClick={bukaModal}>
          Buat tryout baru
        </Button>
      </div>

      {daftar.length === 0 ? (
        <EmptyState
          judul="Belum ada tryout"
          deskripsi="Buat tryout pertama, lalu susun soal dari bank soal."
          aksi={
            <Button type="button" onClick={bukaModal}>
              Buat tryout baru
            </Button>
          }
        />
      ) : (
        <div className="flex flex-col gap-3">
          {daftar.map((tryout) => (
            <Card key={tryout.id} className="flex flex-col gap-4">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-semibold text-foreground">
                      {tryout.judul}
                    </h2>
                    <Badge tone={tryout.gratis ? "success" : "warning"}>
                      {tryout.gratis ? "Gratis" : "Premium"}
                    </Badge>
                    <Badge tone={tryout.aktif ? "brand" : "neutral"}>
                      {tryout.aktif ? "Aktif" : "Draf"}
                    </Badge>
                  </div>
                  <p className="mt-1 text-sm text-neutral-500">
                    {tryout.deskripsi || "Belum ada deskripsi."}
                  </p>
                  <p className="mt-1 text-xs text-neutral-500">
                    Durasi {tryout.durasiMenit} menit · Diubah{" "}
                    {formatTanggalWaktu(tryout.updatedAt)}
                  </p>
                </div>
                <Link
                  href={`/admin/tryout/${tryout.id}`}
                  className="inline-flex h-10 shrink-0 items-center justify-center rounded-control bg-brand-600 px-4 text-sm font-medium text-white transition-colors hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
                >
                  Susun soal
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <Badge tone="neutral">Total {tryout.jumlahSoal} soal</Badge>
                <Badge tone="brand">TWK {tryout.twk}</Badge>
                <Badge tone="brand">TIU {tryout.tiu}</Badge>
                <Badge tone="brand">TKP {tryout.tkp}</Badge>
                {tryout.jumlahSoal !== 110 ? (
                  <Badge tone="warning">Belum 110 soal</Badge>
                ) : null}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={modalBuka}
        onClose={() => {
          if (!menyimpan) setModalBuka(false);
        }}
        title="Buat tryout baru"
      >
        <form onSubmit={simpan} className="flex flex-col gap-4" noValidate>
          <Input
            label="Judul tryout"
            name="judul"
            value={judul}
            onChange={(event) => setJudul(event.target.value)}
            placeholder="Mis. Tryout SKD CPNS — Simulasi 4"
          />
          <Textarea
            label="Deskripsi (opsional)"
            name="deskripsi"
            value={deskripsi}
            onChange={(event) => setDeskripsi(event.target.value)}
            rows={3}
            placeholder="Ringkasan singkat isi tryout"
          />
          <Input
            label="Durasi (menit)"
            name="durasi"
            type="number"
            min={1}
            value={durasi}
            onChange={(event) => setDurasi(event.target.value)}
          />
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={gratis}
              onChange={(event) => setGratis(event.target.checked)}
              className="size-4 accent-brand-600"
            />
            Tryout gratis
          </label>
          <p className="rounded-control bg-brand-50 px-3 py-2 text-xs text-neutral-500">
            Tryout baru dibuat sebagai <strong>Draf</strong>. Aktifkan setelah
            110 soal tersusun (TWK 30, TIU 35, TKP 45).
          </p>
          {galat ? (
            <p role="alert" className="text-sm text-danger-700">
              {galat}
            </p>
          ) : null}
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setModalBuka(false)}
              disabled={menyimpan}
            >
              Batal
            </Button>
            <Button type="submit" loading={menyimpan} disabled={menyimpan}>
              {menyimpan ? "Menyimpan…" : "Simpan tryout"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
