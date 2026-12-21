"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  LABEL_KATEGORI,
  type KategoriSoal,
  type SoalAdminContoh,
  type TryoutAdminContoh,
} from "@/lib/data-contoh";
import { simpanSusunanTryout } from "@/lib/actions/tryout";
import { Badge } from "@/components/ui-ext/Badge";
import { Button } from "@/components/ui-ext/Button";
import { Card } from "@/components/ui-ext/Card";
import { Toast } from "@/components/ui-ext/Toast";
import { TautanTombol } from "@/components/ui-ext/TautanTombol";

type SoalTerpilih = SoalAdminContoh & { nomor: number };

const TARGET_KATEGORI: { kunci: KategoriSoal; label: string; targetKey: "twk" | "tiu" | "tkp" }[] = [
  { kunci: "twk", label: "TWK", targetKey: "twk" },
  { kunci: "tiu", label: "TIU", targetKey: "tiu" },
  { kunci: "tkp", label: "TKP", targetKey: "tkp" },
];

const TARGET: Record<KategoriSoal, number> = { twk: 30, tiu: 35, tkp: 45 };
const TARGET_TOTAL = 110;

export function PenyusunTryoutClient({
  tryout,
  bank,
  terpilihAwal,
}: {
  tryout: TryoutAdminContoh;
  bank: SoalAdminContoh[];
  terpilihAwal: SoalTerpilih[];
}) {
  const router = useRouter();
  const [terpilih, setTerpilih] = useState<SoalTerpilih[]>(terpilihAwal);
  const [aktif, setAktif] = useState(tryout.aktif);
  const [cari, setCari] = useState("");
  const [kategoriBank, setKategoriBank] = useState<"semua" | KategoriSoal>(
    "semua",
  );
  const [toast, setToast] = useState<string | null>(null);
  const [galat, setGalat] = useState<string | null>(null);
  const [menyimpan, setMenyimpan] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hitung = useMemo(() => {
    const hasil: Record<KategoriSoal, number> = { twk: 0, tiu: 0, tkp: 0 };
    for (const soal of terpilih) hasil[soal.kategori] += 1;
    return hasil;
  }, [terpilih]);

  const bankTersaring = useMemo(() => {
    const kataKunci = cari.trim().toLowerCase();
    return bank.filter((soal) => {
      if (soal.status !== "siap") return false;
      if (kategoriBank !== "semua" && soal.kategori !== kategoriBank) {
        return false;
      }
      if (
        kataKunci &&
        !`${soal.kode} ${soal.pertanyaan} ${soal.subTopik}`
          .toLowerCase()
          .includes(kataKunci)
      ) {
        return false;
      }
      return true;
    });
  }, [bank, cari, kategoriBank]);

  const sesuaiTarget =
    terpilih.length === TARGET_TOTAL &&
    TARGET_KATEGORI.every((item) => hitung[item.kunci] === TARGET[item.kunci]);

  function tampilToast(pesan: string) {
    if (timerRef.current) clearTimeout(timerRef.current);
    setToast(pesan);
    timerRef.current = setTimeout(() => setToast(null), 3000);
  }

  function tambahSoal(soal: SoalAdminContoh) {
    setTerpilih((sebelumnya) => {
      if (sebelumnya.some((item) => item.id === soal.id)) return sebelumnya;
      return [
        ...sebelumnya,
        {
          ...soal,
          dipakaiDi: tryout.id,
          nomor: sebelumnya.length + 1,
        },
      ];
    });
    tampilToast("Soal ditambahkan ke susunan.");
  }

  function pindah(indeks: number, arah: -1 | 1) {
    setTerpilih((sebelumnya) => {
      const tujuan = indeks + arah;
      if (tujuan < 0 || tujuan >= sebelumnya.length) return sebelumnya;
      const salinan = [...sebelumnya];
      const sementara = salinan[indeks];
      salinan[indeks] = salinan[tujuan];
      salinan[tujuan] = sementara;
      return salinan.map((item, i) => ({ ...item, nomor: i + 1 }));
    });
  }

  function hapus(indeks: number) {
    setTerpilih((sebelumnya) =>
      sebelumnya
        .filter((_, i) => i !== indeks)
        .map((item, i) => ({ ...item, nomor: i + 1 })),
    );
  }

  async function simpan() {
    if (menyimpan) return;
    setGalat(null);
    setMenyimpan(true);
    try {
      const hasil = await simpanSusunanTryout({
        tryoutId: tryout.id,
        aktif,
        updatedAt: tryout.updatedAt,
        soalIds: terpilih.map((item) => item.id),
      });
      setMenyimpan(false);
      if (!hasil.ok) {
        setGalat(hasil.pesan);
        if (hasil.konflik) router.refresh();
        return;
      }
      tampilToast(hasil.pesan);
      router.refresh();
    } catch {
      setMenyimpan(false);
      setGalat("Koneksi bermasalah saat menyimpan susunan. Coba lagi.");
    }
  }

  return (
    <div className="flex flex-col gap-5">
      {toast ? <Toast pesan={toast} tone="success" /> : null}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              {tryout.judul}
            </h1>
            <Badge tone={tryout.aktif ? "brand" : "neutral"}>
              {tryout.aktif ? "Aktif" : "Draf"}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-neutral-500">
            Target komposisi: TWK {TARGET.twk}, TIU {TARGET.tiu}, TKP{" "}
            {TARGET.tkp} · Total {TARGET_TOTAL} soal · {tryout.durasiMenit} menit
          </p>
        </div>
        <TautanTombol href="/admin/tryout" variant="secondary">
          Kembali ke daftar
        </TautanTombol>
      </div>

      <div className="grid gap-3 sm:grid-cols-4">
        {TARGET_KATEGORI.map((item) => {
          const jumlah = hitung[item.kunci];
          const target = TARGET[item.kunci];
          const pas = jumlah === target;
          return (
            <Card key={item.kunci} className="p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-neutral-500">
                  {LABEL_KATEGORI[item.kunci]}
                </p>
                <Badge tone={pas ? "success" : "warning"}>
                  {pas ? "Pas" : "Belum pas"}
                </Badge>
              </div>
              <p className="mt-1 text-2xl font-semibold tabular-nums text-foreground">
                {jumlah}
                <span className="text-sm font-normal text-neutral-500">
                  {" "}
                  / {target}
                </span>
              </p>
            </Card>
          );
        })}
        <Card
          className={`p-4 ${sesuaiTarget ? "border-success-100 bg-success-50" : "border-warning-200 bg-warning-50"}`}
        >
          <p
            className={`text-xs font-medium ${sesuaiTarget ? "text-success-700" : "text-warning-700"}`}
          >
            Total soal
          </p>
          <p
            className={`mt-1 text-2xl font-semibold tabular-nums ${sesuaiTarget ? "text-success-700" : "text-warning-700"}`}
          >
            {terpilih.length}
            <span className="text-sm font-normal">
              {" "}
              / {TARGET_TOTAL}
            </span>
          </p>
          <p
            className={`text-xs ${sesuaiTarget ? "text-success-700" : "text-warning-700"}`}
          >
            {sesuaiTarget
              ? "Komposisi sudah sesuai"
              : terpilih.length > TARGET_TOTAL
                ? "Melebihi target"
                : "Masih kurang"}
          </p>
        </Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:items-start">
        <Card className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-foreground">
              Bank soal
            </h2>
            <span className="text-xs text-neutral-500">
              {bankTersaring.length} soal siap
            </span>
          </div>
          <p className="rounded-control border border-brand-100 bg-brand-50/40 px-3 py-2 text-xs text-neutral-500">
            Hanya soal berstatus <strong className="text-brand-700">Siap</strong>{" "}
            yang tampil. Soal yang sudah dipakai di paket lain dikunci agar tiap
            paket berbeda.
          </p>
          <input
            type="search"
            value={cari}
            onChange={(event) => setCari(event.target.value)}
            placeholder="Cari kode, pertanyaan, atau sub topik…"
            className="h-10 rounded-control border border-neutral-200 bg-background px-3 text-sm text-foreground outline-none placeholder:text-neutral-500 focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
          />
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { nilai: "semua", label: "Semua" },
                { nilai: "twk", label: "TWK" },
                { nilai: "tiu", label: "TIU" },
                { nilai: "tkp", label: "TKP" },
              ] as const
            ).map((item) => (
              <button
                key={item.nilai}
                type="button"
                aria-pressed={kategoriBank === item.nilai}
                onClick={() => setKategoriBank(item.nilai)}
                className={`inline-flex h-8 items-center rounded-full border px-3 text-xs font-medium transition-colors ${
                  kategoriBank === item.nilai
                    ? "border-brand-600 bg-brand-600 text-white"
                    : "border-neutral-200 bg-background text-neutral-500 hover:text-foreground"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex max-h-[420px] flex-col gap-2 overflow-y-auto pr-1">
            {bankTersaring.length === 0 ? (
              <p className="rounded-control border border-neutral-100 bg-brand-50/30 p-3 text-sm text-neutral-500">
                Tidak ada soal yang cocok dengan pencarian.
              </p>
            ) : (
              bankTersaring.map((soal) => {
                const dipakaiLain = Boolean(
                  soal.dipakaiDi && soal.dipakaiDi !== tryout.id,
                );
                const sudahDipilih = terpilih.some(
                  (item) => item.id === soal.id,
                );
                const sudahDiPaketIni = sudahDipilih;
                return (
                  <div
                    key={soal.id}
                    className="flex items-start justify-between gap-3 rounded-control border border-neutral-100 p-3"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge tone="brand">
                          {LABEL_KATEGORI[soal.kategori]}
                        </Badge>
                        <span className="font-mono text-[11px] text-neutral-500">
                          {soal.kode}
                        </span>
                        <span className="text-xs text-neutral-500">
                          {soal.subTopik}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-sm text-foreground">
                        {soal.pertanyaan}
                      </p>
                      {dipakaiLain ? (
                        <p className="mt-1 text-xs text-danger-700">
                          Sudah dipakai paket lain — tidak bisa ditambahkan.
                        </p>
                      ) : null}
                      {sudahDiPaketIni ? (
                        <p className="mt-1 text-xs text-neutral-500">
                          Sudah ada di paket ini.
                        </p>
                      ) : null}
                    </div>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => tambahSoal(soal)}
                      disabled={dipakaiLain || sudahDiPaketIni}
                      className="shrink-0"
                    >
                      {dipakaiLain
                        ? "Terkunci"
                        : sudahDiPaketIni
                          ? "Ditambahkan"
                          : "Tambah"}
                    </Button>
                  </div>
                );
              })
            )}
          </div>
        </Card>

        <Card className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-foreground">
              Susunan soal
            </h2>
            <span className="text-xs text-neutral-500">
              {terpilih.length} soal
            </span>
          </div>

          {terpilih.length === 0 ? (
            <p className="rounded-control border border-neutral-100 bg-brand-50/30 p-4 text-sm text-neutral-500">
              Belum ada soal di tryout ini. Tambahkan dari bank soal di sebelah
              kiri.
            </p>
          ) : (
            <ol className="flex max-h-[520px] flex-col gap-2 overflow-y-auto pr-1">
              {terpilih.map((soal, indeks) => (
                <li
                  key={soal.id}
                  className="flex items-start gap-2 rounded-control border border-neutral-100 bg-background p-2.5"
                >
                  <span className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-semibold tabular-nums text-brand-700">
                    {indeks + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge tone="brand">
                        {LABEL_KATEGORI[soal.kategori]}
                      </Badge>
                      <span className="text-xs text-neutral-500">
                        {soal.subTopik}
                      </span>
                    </div>
                    <p className="mt-0.5 line-clamp-2 text-xs text-foreground">
                      {soal.pertanyaan}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => pindah(indeks, -1)}
                      disabled={indeks === 0}
                      aria-label={`Naikkan soal nomor ${indeks + 1}`}
                      className="inline-flex size-8 items-center justify-center rounded-control border border-neutral-200 text-sm text-neutral-500 hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      onClick={() => pindah(indeks, 1)}
                      disabled={indeks === terpilih.length - 1}
                      aria-label={`Turunkan soal nomor ${indeks + 1}`}
                      className="inline-flex size-8 items-center justify-center rounded-control border border-neutral-200 text-sm text-neutral-500 hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      onClick={() => hapus(indeks)}
                      aria-label={`Hapus soal nomor ${indeks + 1}`}
                      className="inline-flex size-8 items-center justify-center rounded-control border border-danger-100 text-sm text-danger-700 hover:bg-danger-50"
                    >
                      ×
                    </button>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </Card>
      </div>

      <div className="flex flex-col gap-3 rounded-card border border-neutral-100 bg-background p-4 shadow-sm">
        <label className="flex items-start gap-2 text-sm text-foreground">
          <input
            type="checkbox"
            checked={aktif}
            onChange={(event) => setAktif(event.target.checked)}
            disabled={menyimpan}
            className="mt-0.5 size-4 accent-brand-600"
          />
          <span>
            Aktifkan tryout
            <span className="block text-xs text-neutral-500">
              Hanya bisa diaktifkan jika sudah 110 soal (TWK 30, TIU 35, TKP 45).
              Tanpa centang, susunan disimpan sebagai draf.
            </span>
          </span>
        </label>
        {galat ? (
          <p
            role="alert"
            className="rounded-control border border-danger-100 bg-danger-50 px-3 py-2 text-sm text-danger-700"
          >
            {galat}
          </p>
        ) : null}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-neutral-500">
            {terpilih.length} dari {TARGET_TOTAL} soal terpilih
          </p>
          <div className="flex flex-wrap gap-2">
            <TautanTombol href="/admin/tryout" variant="secondary">
              Batal
            </TautanTombol>
            <Button
              type="button"
              onClick={() => void simpan()}
              loading={menyimpan}
              disabled={menyimpan}
            >
              {menyimpan ? "Menyimpan…" : "Simpan susunan"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
