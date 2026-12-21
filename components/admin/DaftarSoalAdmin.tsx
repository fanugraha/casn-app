"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  DAFTAR_SOAL_CONTOH,
  DAFTAR_TRYOUT_ADMIN_CONTOH,
  LABEL_KATEGORI,
  type KategoriSoal,
  type LevelSoal,
  type SoalAdminContoh,
  type StatusSoal,
} from "@/lib/data-contoh";
import { formatTanggalWaktu } from "@/lib/format";
import { Badge } from "@/components/ui-ext/Badge";
import { EmptyState, StatCard } from "@/components/admin/AdminUi";

type FilterKategori = "semua" | KategoriSoal;
type FilterStatus = "semua" | StatusSoal;
type FilterLevel = "semua" | LevelSoal;
type FilterPemakaian = "semua" | "tersedia" | "terpakai";

const FILTER_KATEGORI: { nilai: FilterKategori; label: string }[] = [
  { nilai: "semua", label: "Semua kategori" },
  { nilai: "twk", label: "TWK" },
  { nilai: "tiu", label: "TIU" },
  { nilai: "tkp", label: "TKP" },
];

const FILTER_STATUS: { nilai: FilterStatus; label: string }[] = [
  { nilai: "semua", label: "Semua status" },
  { nilai: "draf", label: "Draf" },
  { nilai: "review", label: "Review" },
  { nilai: "siap", label: "Siap" },
  { nilai: "arsip", label: "Arsip" },
];

const FILTER_LEVEL: { nilai: FilterLevel; label: string }[] = [
  { nilai: "semua", label: "Semua level" },
  { nilai: "mudah", label: "Mudah" },
  { nilai: "sedang", label: "Sedang" },
  { nilai: "sulit", label: "Sulit" },
];

const FILTER_PEMAKAIAN: { nilai: FilterPemakaian; label: string }[] = [
  { nilai: "semua", label: "Semua pemakaian" },
  { nilai: "tersedia", label: "Belum dipakai" },
  { nilai: "terpakai", label: "Sudah dipakai" },
];

const LABEL_STATUS: Record<StatusSoal, string> = {
  draf: "Draf",
  review: "Review",
  siap: "Siap",
  arsip: "Arsip",
};

const TONE_STATUS: Record<StatusSoal, "neutral" | "warning" | "success"> = {
  draf: "neutral",
  review: "warning",
  siap: "success",
  arsip: "neutral",
};

const LABEL_LEVEL: Record<LevelSoal, string> = {
  mudah: "Mudah",
  sedang: "Sedang",
  sulit: "Sulit",
};

const TONE_LEVEL: Record<LevelSoal, "success" | "warning" | "danger"> = {
  mudah: "success",
  sedang: "warning",
  sulit: "danger",
};

export function DaftarSoalAdmin({
  daftar = DAFTAR_SOAL_CONTOH,
}: {
  daftar?: SoalAdminContoh[];
}) {
  const [cari, setCari] = useState("");
  const [kategori, setKategori] = useState<FilterKategori>("semua");
  const [status, setStatus] = useState<FilterStatus>("semua");
  const [level, setLevel] = useState<FilterLevel>("semua");
  const [pemakaian, setPemakaian] = useState<FilterPemakaian>("semua");

  const judulTryout = useMemo(() => {
    const peta = new Map<string, string>();
    for (const tryout of DAFTAR_TRYOUT_ADMIN_CONTOH) {
      peta.set(tryout.id, tryout.judul);
    }
    return peta;
  }, []);

  const ringkas = useMemo(
    () => ({
      siap: daftar.filter((soal) => soal.status === "siap").length,
      tersedia: daftar.filter(
        (soal) => soal.status === "siap" && soal.dipakaiDi === null,
      ).length,
      terpakai: daftar.filter((soal) => soal.dipakaiDi !== null).length,
      drafReview: daftar.filter(
        (soal) => soal.status === "draf" || soal.status === "review",
      ).length,
    }),
    [daftar],
  );

  const tersaring = useMemo(() => {
    const kataKunci = cari.trim().toLowerCase();
    return daftar.filter((soal) => {
      if (kategori !== "semua" && soal.kategori !== kategori) return false;
      if (status !== "semua" && soal.status !== status) return false;
      if (level !== "semua" && soal.level !== level) return false;
      if (pemakaian === "tersedia" && soal.dipakaiDi !== null) return false;
      if (pemakaian === "terpakai" && soal.dipakaiDi === null) return false;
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
  }, [cari, daftar, kategori, level, pemakaian, status]);

  function resetFilter() {
    setCari("");
    setKategori("semua");
    setStatus("semua");
    setLevel("semua");
    setPemakaian("semua");
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Stok siap pakai"
          nilai={ringkas.tersedia}
          keterangan="Siap & belum masuk paket"
          tone="success"
        />
        <StatCard
          label="Sudah dipakai"
          nilai={ringkas.terpakai}
          keterangan="Terkunci di satu paket"
          tone="brand"
        />
        <StatCard
          label="Draf & review"
          nilai={ringkas.drafReview}
          keterangan="Belum bisa dipakai"
          tone="warning"
        />
        <StatCard
          label="Total soal"
          nilai={daftar.length}
          keterangan={`${ringkas.siap} berstatus siap`}
        />
      </div>

      <div className="flex flex-col gap-3 rounded-card border border-neutral-100 bg-background p-4 shadow-sm">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="cari-soal"
            className="text-sm font-medium text-foreground"
          >
            Cari soal
          </label>
          <input
            id="cari-soal"
            type="search"
            value={cari}
            onChange={(event) => setCari(event.target.value)}
            placeholder="Cari kode, pertanyaan, atau sub topik…"
            className="h-11 rounded-control border border-neutral-200 bg-background px-3 text-sm text-foreground outline-none placeholder:text-neutral-500 focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {FILTER_KATEGORI.map((item) => (
            <button
              key={item.nilai}
              type="button"
              aria-pressed={kategori === item.nilai}
              onClick={() => setKategori(item.nilai)}
              className={`inline-flex h-9 items-center rounded-full border px-3.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 ${
                kategori === item.nilai
                  ? "border-brand-600 bg-brand-600 text-white"
                  : "border-neutral-200 bg-background text-neutral-500 hover:border-brand-200 hover:text-foreground"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            {
              label: "Saring status soal",
              value: status,
              onChange: (nilai: string) => setStatus(nilai as FilterStatus),
              opsi: FILTER_STATUS,
            },
            {
              label: "Saring level soal",
              value: level,
              onChange: (nilai: string) => setLevel(nilai as FilterLevel),
              opsi: FILTER_LEVEL,
            },
            {
              label: "Saring pemakaian soal",
              value: pemakaian,
              onChange: (nilai: string) =>
                setPemakaian(nilai as FilterPemakaian),
              opsi: FILTER_PEMAKAIAN,
            },
          ].map((item) => (
            <select
              key={item.label}
              aria-label={item.label}
              value={item.value}
              onChange={(event) => item.onChange(event.target.value)}
              className="h-9 rounded-control border border-neutral-200 bg-background px-3 text-sm text-foreground outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            >
              {item.opsi.map((opsi) => (
                <option key={opsi.nilai} value={opsi.nilai}>
                  {opsi.label}
                </option>
              ))}
            </select>
          ))}
        </div>
      </div>

      <p aria-live="polite" className="text-xs text-neutral-500">
        Menampilkan {tersaring.length} dari {daftar.length} soal · 1 soal hanya
        boleh dipakai di 1 paket
      </p>

      {tersaring.length === 0 ? (
        <EmptyState
          judul="Tidak ada soal yang cocok"
          deskripsi="Coba ubah kata kunci atau filter kategori/status/level/pemakaian."
          aksi={
            <button
              type="button"
              onClick={resetFilter}
              className="inline-flex h-9 items-center justify-center rounded-control bg-brand-50 px-3 text-sm font-medium text-brand-700 hover:bg-brand-100"
            >
              Reset filter
            </button>
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-card border border-neutral-100 bg-background shadow-sm">
          <table className="w-full min-w-[880px] text-left text-sm">
            <thead className="border-b border-neutral-100 text-xs text-neutral-500">
              <tr>
                <th className="px-4 py-3 font-medium">Pertanyaan</th>
                <th className="px-4 py-3 font-medium">Kategori</th>
                <th className="px-4 py-3 font-medium">Level</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Dipakai di</th>
                <th className="px-4 py-3 font-medium">Diubah</th>
                <th className="px-4 py-3 text-right font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {tersaring.map((soal) => (
                <tr
                  key={soal.id}
                  className="border-b border-neutral-100 align-top last:border-0"
                >
                  <td className="max-w-[420px] px-4 py-3">
                    <p className="font-mono text-[11px] text-neutral-500">
                      {soal.kode}
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-foreground">
                      {soal.pertanyaan}
                    </p>
                    <p className="mt-0.5 text-xs text-neutral-500">
                      {soal.subTopik || "-"}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone="brand">{LABEL_KATEGORI[soal.kategori]}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={TONE_LEVEL[soal.level]}>
                      {LABEL_LEVEL[soal.level]}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={TONE_STATUS[soal.status]}>
                      {LABEL_STATUS[soal.status]}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    {soal.dipakaiDi ? (
                      <Badge tone="neutral">
                        {judulTryout.get(soal.dipakaiDi) ?? "Paket lain"}
                      </Badge>
                    ) : (
                      <span className="text-xs text-neutral-500">Tersedia</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-neutral-500">
                    {formatTanggalWaktu(soal.updatedAt)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/admin/soal/${soal.id}`}
                      className="inline-flex h-9 items-center justify-center rounded-control bg-brand-50 px-3 text-sm font-medium text-brand-700 transition-colors hover:bg-brand-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
