"use client";

import { useId, useMemo, useState, type FormEvent } from "react";
import type { SoalSesi } from "@/lib/validation/cat";

export type JawabanPeserta = {
  opsiId: string | null;
  ragu: boolean;
};

export type GridNomorProps = {
  soal: SoalSesi[];
  indeks: number;
  jawaban: Record<string, JawabanPeserta>;
  onPilih: (indeks: number) => void;
};

type FilterKategori = "semua" | SoalSesi["kategori"];

const TAB: { kunci: FilterKategori; label: string }[] = [
  { kunci: "semua", label: "Semua" },
  { kunci: "twk", label: "TWK" },
  { kunci: "tiu", label: "TIU" },
  { kunci: "tkp", label: "TKP" },
];

export function GridNomor({ soal, indeks, jawaban, onPilih }: GridNomorProps) {
  const idLompat = useId();
  const [filter, setFilter] = useState<FilterKategori>("semua");
  const [nomorLompat, setNomorLompat] = useState("");
  const [galatLompat, setGalatLompat] = useState<string | null>(null);

  const jumlahKategori = useMemo(() => {
    const hitung: Record<FilterKategori, number> = {
      semua: soal.length,
      twk: 0,
      tiu: 0,
      tkp: 0,
    };
    for (const s of soal) hitung[s.kategori] += 1;
    return hitung;
  }, [soal]);

  const daftar = useMemo(
    () =>
      soal
        .map((s, i) => ({ s, i }))
        .filter(({ s }) => filter === "semua" || s.kategori === filter),
    [soal, filter],
  );

  function lompatKeNomor(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const angka = Number(nomorLompat);
    if (!Number.isInteger(angka) || angka < 1 || angka > soal.length) {
      setGalatLompat(`Masukkan nomor 1–${soal.length}.`);
      return;
    }
    const target = soal.findIndex((s) => s.nomor === angka);
    if (target < 0) {
      setGalatLompat("Nomor soal tidak ditemukan.");
      return;
    }
    setGalatLompat(null);
    setNomorLompat("");
    setFilter("semua");
    onPilih(target);
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <div
        className="flex flex-wrap gap-1.5"
        role="group"
        aria-label="Filter kategori nomor soal"
      >
        {TAB.map((t) => {
          const aktif = filter === t.kunci;
          return (
            <button
              key={t.kunci}
              type="button"
              aria-pressed={aktif}
              onClick={() => setFilter(t.kunci)}
              className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 ${
                aktif
                  ? "bg-brand-600 text-white"
                  : "bg-neutral-100 text-neutral-600 hover:bg-brand-50 hover:text-brand-700"
              }`}
            >
              {t.label} ({jumlahKategori[t.kunci]})
            </button>
          );
        })}
      </div>

      <form onSubmit={lompatKeNomor} className="flex items-center gap-2">
        <label htmlFor={idLompat} className="sr-only">
          Lompat ke nomor soal
        </label>
        <input
          id={idLompat}
          type="number"
          inputMode="numeric"
          min={1}
          max={soal.length}
          value={nomorLompat}
          onChange={(e) => {
            setNomorLompat(e.target.value);
            if (galatLompat) setGalatLompat(null);
          }}
          placeholder="Ke nomor..."
          className="h-9 min-w-0 flex-1 rounded-control border border-neutral-200 bg-background px-3 text-sm text-foreground placeholder:text-neutral-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
        />
        <button
          type="submit"
          className="h-9 shrink-0 rounded-control bg-brand-50 px-3 text-sm font-medium text-brand-700 transition-colors hover:bg-brand-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
        >
          Buka
        </button>
      </form>
      {galatLompat ? (
        <p role="alert" className="text-xs text-danger-700">
          {galatLompat}
        </p>
      ) : null}

      <div className="max-h-[420px] min-h-0 flex-1 overflow-y-auto overscroll-contain pr-1">
        <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-10 lg:grid-cols-6">
          {daftar.map(({ s, i }) => {
            const j = jawaban[s.soal_id] ?? { opsiId: null, ragu: false };
            const dijawab = j.opsiId !== null;
            const sekarang = i === indeks;

            let gaya =
              "border-neutral-200 bg-background text-neutral-500 hover:border-brand-200 hover:bg-brand-50/40";
            if (j.ragu) {
              gaya = "border-warning-200 bg-warning-50 text-warning-700";
            } else if (dijawab) {
              gaya = "border-brand-600 bg-brand-600 text-white";
            }

            return (
              <button
                key={s.soal_id}
                type="button"
                onClick={() => onPilih(i)}
                aria-current={sekarang ? "true" : undefined}
                aria-label={`Soal ${s.nomor}, ${dijawab ? "sudah dijawab" : "belum dijawab"}${j.ragu ? ", ditandai ragu" : ""}`}
                className={`relative h-10 rounded-control border text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 ${gaya} ${
                  sekarang ? "ring-2 ring-brand-500 ring-offset-2 ring-offset-background" : ""
                }`}
              >
                {s.nomor}
                {j.ragu ? (
                  <span
                    aria-hidden
                    className="absolute right-1 top-1 size-1.5 rounded-full bg-warning-600"
                  />
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-neutral-500">
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="size-2.5 rounded-full bg-brand-600" />
          Dijawab
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="size-2.5 rounded-full bg-warning-200" />
          Ragu-ragu
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="size-2.5 rounded-full border border-neutral-200 bg-background" />
          Belum
        </span>
      </div>
    </div>
  );
}
