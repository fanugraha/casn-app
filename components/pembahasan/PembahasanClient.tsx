"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  LABEL_KATEGORI,
  type KategoriSoal,
  type SoalPembahasanContoh,
} from "@/lib/data-contoh";
import { Badge } from "@/components/ui-ext/Badge";
import { Card } from "@/components/ui-ext/Card";
import { urlGambarHttpAman } from "@/lib/gambar-soal";

type Filter = "semua" | KategoriSoal;
type StatusSoal = "benar" | "salah" | "kosong";

const FILTER: { nilai: Filter; label: string }[] = [
  { nilai: "semua", label: "Semua" },
  { nilai: "twk", label: "TWK" },
  { nilai: "tiu", label: "TIU" },
  { nilai: "tkp", label: "TKP" },
];

const KELAS_LINGKARAN: Record<StatusSoal, string> = {
  benar: "border-success-600 bg-success-50 text-success-700",
  salah: "border-danger-600 bg-danger-50 text-danger-700",
  kosong: "border-neutral-200 bg-background text-neutral-500",
};

function statusSoal(soal: SoalPembahasanContoh): StatusSoal {
  if (!soal.opsiDipilihId) return "kosong";
  const dipilih = soal.opsi.find((opsi) => opsi.id === soal.opsiDipilihId);
  if (!dipilih) return "kosong";
  const nilaiMaksimal = Math.max(...soal.opsi.map((opsi) => opsi.nilai));
  return dipilih.nilai === nilaiMaksimal && nilaiMaksimal > 0
    ? "benar"
    : "salah";
}

const LABEL_STATUS: Record<StatusSoal, string> = {
  benar: "Benar",
  salah: "Salah",
  kosong: "Tidak dijawab",
};

export function PembahasanClient({
  judul,
  email,
  daftar,
}: {
  judul: string;
  email: string;
  daftar: SoalPembahasanContoh[];
}) {
  const [filter, setFilter] = useState<Filter>("semua");
  const [idAktif, setIdAktif] = useState<string>(daftar[0]?.soalId ?? "");
  const [gridTerbuka, setGridTerbuka] = useState(false);

  const tersaring = useMemo(() => {
    if (filter === "semua") return daftar;
    return daftar.filter((soal) => soal.kategori === filter);
  }, [daftar, filter]);

  const indeksAktif = Math.max(
    0,
    tersaring.findIndex((soal) => soal.soalId === idAktif),
  );
  const aktif = tersaring[indeksAktif] ?? tersaring[0] ?? null;

  const hitungStatus = useMemo(() => {
    const hasil: Record<StatusSoal, number> = { benar: 0, salah: 0, kosong: 0 };
    for (const soal of daftar) hasil[statusSoal(soal)] += 1;
    return hasil;
  }, [daftar]);

  function gantiFilter(nilai: Filter) {
    setFilter(nilai);
    const pertama =
      nilai === "semua"
        ? daftar[0]
        : daftar.find((soal) => soal.kategori === nilai);
    if (pertama) setIdAktif(pertama.soalId);
  }

  function pindah(arah: -1 | 1) {
    if (tersaring.length === 0) return;
    const berikut =
      (indeksAktif + arah + tersaring.length) % tersaring.length;
    setIdAktif(tersaring[berikut].soalId);
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        pindah(-1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        pindah(1);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  if (!aktif) {
    return (
      <Card className="flex flex-col items-center gap-2 text-center">
        <h2 className="text-base font-semibold text-foreground">
          Belum ada pembahasan
        </h2>
        <Link
          href="/riwayat"
          className="inline-flex h-10 items-center justify-center rounded-control bg-brand-600 px-4 text-sm font-medium text-white hover:bg-brand-700"
        >
          Kembali ke riwayat
        </Link>
      </Card>
    );
  }

  const statusAktif = statusSoal(aktif);
  const gambarSoal = urlGambarHttpAman(aktif.gambarUrl);
  const nilaiMaksimal = Math.max(...aktif.opsi.map((opsi) => opsi.nilai));
  const jumlahBenar = hitungStatus.benar;
  const jumlahSalah = hitungStatus.salah;
  const jumlahKosong = hitungStatus.kosong;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-medium text-brand-700">Pembahasan</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground">
            {judul}
          </h1>
          <p className="mt-1 text-xs text-neutral-500">
            Akses peserta: <span className="break-all">{email}</span>
          </p>
        </div>
        <Link
          href="/riwayat"
          className="inline-flex h-10 shrink-0 items-center justify-center rounded-control bg-brand-50 px-4 text-sm font-medium text-brand-700 transition-colors hover:bg-brand-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
        >
          Kembali ke riwayat
        </Link>
      </div>

      <div className="grid gap-5 lg:grid-cols-[260px_minmax(0,1fr)] lg:items-start">
        <aside className="flex flex-col gap-3 lg:sticky lg:top-4">
          <Card className="flex flex-col gap-3 p-4">
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-control bg-success-50 px-2 py-2">
                <p className="text-lg font-semibold tabular-nums text-success-700">
                  {jumlahBenar}
                </p>
                <p className="text-[11px] text-success-700">Benar</p>
              </div>
              <div className="rounded-control bg-danger-50 px-2 py-2">
                <p className="text-lg font-semibold tabular-nums text-danger-700">
                  {jumlahSalah}
                </p>
                <p className="text-[11px] text-danger-700">Salah</p>
              </div>
              <div className="rounded-control bg-neutral-100 px-2 py-2">
                <p className="text-lg font-semibold tabular-nums text-neutral-500">
                  {jumlahKosong}
                </p>
                <p className="text-[11px] text-neutral-500">Kosong</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setGridTerbuka((sebelumnya) => !sebelumnya)}
              aria-expanded={gridTerbuka}
              className="inline-flex h-10 items-center justify-center rounded-control border border-neutral-200 bg-background px-3 text-sm font-medium text-foreground transition-colors hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 lg:hidden"
            >
              {gridTerbuka ? "Tutup daftar nomor" : "Buka daftar nomor"}
            </button>

            <div className={gridTerbuka ? "block" : "hidden lg:block"}>
              <p className="mb-2 text-xs font-medium text-neutral-500">
                Nomor soal
              </p>
              <div className="grid grid-cols-5 gap-1.5">
                {tersaring.map((soal) => {
                  const status = statusSoal(soal);
                  const dipilih = soal.soalId === aktif.soalId;
                  return (
                    <button
                      key={soal.soalId}
                      type="button"
                      onClick={() => {
                        setIdAktif(soal.soalId);
                        setGridTerbuka(false);
                      }}
                      aria-label={`Soal ${soal.nomor}, ${LABEL_STATUS[status]}`}
                      aria-current={dipilih ? "true" : undefined}
                      className={`inline-flex aspect-square items-center justify-center rounded-control border text-sm font-medium tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 ${
                        KELAS_LINGKARAN[status]
                      } ${dipilih ? "ring-2 ring-brand-500 ring-offset-1" : ""}`}
                    >
                      {soal.nomor}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-[11px] text-neutral-500">
                Pakai tombol ← → untuk pindah soal.
              </p>
            </div>
          </Card>
        </aside>

        <div className="flex min-w-0 flex-col gap-4">
          <div
            role="group"
            aria-label="Filter kategori soal"
            className="flex flex-wrap items-center gap-2"
          >
            {FILTER.map((item) => {
              const dipilih = filter === item.nilai;
              return (
                <button
                  key={item.nilai}
                  type="button"
                  aria-pressed={dipilih}
                  onClick={() => gantiFilter(item.nilai)}
                  className={`inline-flex h-9 items-center rounded-full border px-3.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 ${
                    dipilih
                      ? "border-brand-600 bg-brand-600 text-white"
                      : "border-neutral-200 bg-background text-neutral-500 hover:border-brand-200 hover:text-foreground"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <p className="sr-only" aria-live="polite">
            Soal {aktif.nomor} dari {tersaring.length}, status{" "}
            {LABEL_STATUS[statusAktif]}
          </p>

          <Card className="relative overflow-hidden">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 select-none overflow-hidden"
            >
              <div className="absolute -inset-10 flex -rotate-12 flex-wrap content-center justify-center gap-x-10 gap-y-8 opacity-[0.045]">
                {Array.from({ length: 20 }).map((_, indeks) => (
                  <span
                    key={indeks}
                    className="whitespace-nowrap text-sm font-semibold text-foreground"
                  >
                    {email}
                  </span>
                ))}
              </div>
            </div>

            <div className="relative flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-foreground">
                    Soal {aktif.nomor}
                  </span>
                  <Badge tone="brand">{LABEL_KATEGORI[aktif.kategori]}</Badge>
                  {aktif.subTopik ? (
                    <Badge tone="neutral">{aktif.subTopik}</Badge>
                  ) : null}
                </div>
                <Badge
                  tone={
                    statusAktif === "benar"
                      ? "success"
                      : statusAktif === "salah"
                        ? "danger"
                        : "neutral"
                  }
                >
                  {LABEL_STATUS[statusAktif]}
                </Badge>
              </div>

              {aktif.pertanyaan.trim() ? (
                <p className="text-sm leading-relaxed text-foreground">
                  {aktif.pertanyaan}
                </p>
              ) : null}

              {gambarSoal ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={gambarSoal}
                  alt={`Gambar soal nomor ${aktif.nomor}`}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="max-h-80 w-auto max-w-full rounded-control border border-neutral-100"
                />
              ) : null}

              <ul className="flex flex-col gap-2">
                {aktif.opsi.map((opsi) => {
                  const dipilih = aktif.opsiDipilihId === opsi.id;
                  const kunci = opsi.nilai === nilaiMaksimal && nilaiMaksimal > 0;
                  const gambarOpsi = urlGambarHttpAman(opsi.gambarUrl);
                  const kelas = kunci
                    ? "border-success-600 bg-success-50"
                    : dipilih
                      ? "border-danger-600 bg-danger-50"
                      : "border-neutral-100 bg-background";
                  return (
                    <li
                      key={opsi.id}
                      className={`flex items-start gap-3 rounded-control border px-3 py-2.5 ${kelas}`}
                    >
                      <span
                        className={`mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${
                          kunci
                            ? "border-success-600 bg-success-600 text-white"
                            : dipilih
                              ? "border-danger-600 bg-danger-600 text-white"
                              : "border-neutral-200 bg-background text-neutral-500"
                        }`}
                      >
                        {opsi.label}
                      </span>
                      <div className="min-w-0 flex-1">
                        {opsi.teks.trim() ? (
                          <p className="text-sm text-foreground">{opsi.teks}</p>
                        ) : null}
                        {gambarOpsi ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={gambarOpsi}
                            alt={`Gambar opsi ${opsi.label}`}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            className={`max-h-48 w-auto max-w-full rounded-control border border-neutral-100 ${
                              opsi.teks.trim() ? "mt-2" : ""
                            }`}
                          />
                        ) : null}
                        <div className="mt-1 flex flex-wrap gap-1.5">
                          {dipilih ? (
                            <Badge tone={kunci ? "success" : "danger"}>
                              Jawaban kamu
                            </Badge>
                          ) : null}
                          {kunci ? <Badge tone="success">Kunci jawaban</Badge> : null}
                          {aktif.kategori === "tkp" ? (
                            <Badge tone="neutral">Nilai {opsi.nilai}</Badge>
                          ) : null}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div className="rounded-control border border-brand-100 bg-brand-50/50 p-4">
                <p className="text-sm font-semibold text-brand-700">
                  Pembahasan
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-foreground">
                  {aktif.pembahasan}
                </p>
              </div>

              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => pindah(-1)}
                  className="inline-flex h-10 items-center justify-center rounded-control border border-neutral-200 bg-background px-4 text-sm font-medium text-foreground transition-colors hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
                >
                  ← Sebelumnya
                </button>
                <span className="text-xs tabular-nums text-neutral-500">
                  {indeksAktif + 1} / {tersaring.length}
                </span>
                <button
                  type="button"
                  onClick={() => pindah(1)}
                  className="inline-flex h-10 items-center justify-center rounded-control bg-brand-600 px-4 text-sm font-medium text-white transition-colors hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
                >
                  Berikutnya →
                </button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
