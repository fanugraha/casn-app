"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  LABEL_KATEGORI,
  type KategoriSoal,
  type SoalPembahasanContoh,
} from "@/lib/data-contoh";
import { Badge } from "@/components/ui-ext/Badge";
import { Button } from "@/components/ui-ext/Button";
import { Card } from "@/components/ui-ext/Card";
import { TautanTombol } from "@/components/ui-ext/TautanTombol";
import { urlGambarHttpAman } from "@/lib/gambar-soal";

type Filter = "semua" | KategoriSoal;
type StatusSoal = "benar" | "salah" | "kosong";

const FOKUSABEL =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

const FILTER: { nilai: Filter; label: string }[] = [
  { nilai: "semua", label: "Semua" },
  { nilai: "twk", label: "TWK" },
  { nilai: "tiu", label: "TIU" },
  { nilai: "tkp", label: "TKP" },
];

const KELAS_LINGKARAN: Record<StatusSoal, string> = {
  benar: "border-success-600/30 bg-success-50 text-success-700",
  salah: "border-danger-600/30 bg-danger-50 text-danger-700",
  kosong: "border-neutral-200 bg-neutral-100 text-neutral-500",
};

const LABEL_STATUS: Record<StatusSoal, string> = {
  benar: "Benar",
  salah: "Salah",
  kosong: "Tidak dijawab",
};

function statusSoal(soal: SoalPembahasanContoh): StatusSoal {
  if (!soal.opsiDipilihId) return "kosong";
  const dipilih = soal.opsi.find((opsi) => opsi.id === soal.opsiDipilihId);
  if (!dipilih) return "kosong";
  const nilaiMaksimal = Math.max(...soal.opsi.map((opsi) => opsi.nilai));
  return dipilih.nilai === nilaiMaksimal && nilaiMaksimal > 0 ? "benar" : "salah";
}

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
  const panelGridRef = useRef<HTMLDivElement>(null);
  const tombolDaftarRef = useRef<HTMLButtonElement>(null);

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
    const berikut = (indeksAktif + arah + tersaring.length) % tersaring.length;
    setIdAktif(tersaring[berikut].soalId);
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (gridTerbuka) return;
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

  useEffect(() => {
    if (!gridTerbuka) return;
    const tombolDaftar = tombolDaftarRef.current;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setGridTerbuka(false);
        return;
      }
      if (event.key !== "Tab" || !panelGridRef.current) return;
      const daftarFokus = Array.from(
        panelGridRef.current.querySelectorAll<HTMLElement>(FOKUSABEL),
      );
      if (daftarFokus.length === 0) {
        event.preventDefault();
        panelGridRef.current.focus();
        return;
      }
      const pertama = daftarFokus[0];
      const terakhir = daftarFokus[daftarFokus.length - 1];
      const aktifEl = document.activeElement;
      if (
        event.shiftKey &&
        (aktifEl === pertama || aktifEl === panelGridRef.current)
      ) {
        event.preventDefault();
        terakhir.focus();
      } else if (!event.shiftKey && aktifEl === terakhir) {
        event.preventDefault();
        pertama.focus();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      tombolDaftar?.focus();
    };
  }, [gridTerbuka]);

  if (!aktif) {
    return (
      <Card className="flex flex-col items-center gap-2 text-center">
        <h2 className="text-base font-semibold text-foreground">
          Belum ada pembahasan
        </h2>
        <TautanTombol href="/riwayat" size="md">
          Kembali ke riwayat
        </TautanTombol>
      </Card>
    );
  }

  const statusAktif = statusSoal(aktif);
  const gambarSoal = urlGambarHttpAman(aktif.gambarUrl);
  const nilaiMaksimal = Math.max(...aktif.opsi.map((opsi) => opsi.nilai));
  const jumlahBenar = hitungStatus.benar;
  const jumlahSalah = hitungStatus.salah;
  const jumlahKosong = hitungStatus.kosong;

  function daftarNomor() {
    return (
      <div className="grid max-h-[420px] grid-cols-5 gap-2 overflow-y-auto overscroll-contain pr-1">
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
              className={`relative flex aspect-square items-center justify-center rounded-lg border text-sm font-semibold tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 ${KELAS_LINGKARAN[status]} ${
                dipilih
                  ? "ring-2 ring-brand-500 ring-offset-2 ring-offset-background"
                  : ""
              }`}
            >
              {soal.nomor}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="flex min-w-0 flex-col gap-6">
          <Card className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="mb-1 text-sm font-semibold text-brand-600">
                  Pembahasan
                </p>
                <h1 className="text-xl font-bold tracking-tight text-slate-800">
                  {judul}
                </h1>
                <p className="mt-2 text-xs text-neutral-500">
                  Akses peserta: <span className="break-all">{email}</span>
                </p>
              </div>
              <TautanTombol
                href="/riwayat"
                variant="secondary"
                size="sm"
                className="shrink-0"
              >
                Kembali ke riwayat
              </TautanTombol>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-neutral-100 pt-4 lg:hidden">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
                <span className="rounded-full bg-success-50 px-2.5 py-1 text-success-700">
                  Benar {jumlahBenar}
                </span>
                <span className="rounded-full bg-danger-50 px-2.5 py-1 text-danger-700">
                  Salah {jumlahSalah}
                </span>
                <span className="rounded-full bg-neutral-100 px-2.5 py-1 text-neutral-500">
                  Kosong {jumlahKosong}
                </span>
              </div>
              <button
                ref={tombolDaftarRef}
                type="button"
                onClick={() => setGridTerbuka(true)}
                aria-haspopup="dialog"
                aria-controls="panel-daftar-nomor-pembahasan"
                className="h-11 rounded-control border border-neutral-200 bg-background px-3 text-sm font-medium text-foreground transition-colors hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
              >
                Daftar nomor
              </button>
            </div>
          </Card>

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
                  className={`inline-flex h-10 items-center rounded-full border px-3.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 ${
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

          <Card className="relative overflow-hidden p-6 sm:p-8">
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

            <div className="relative flex flex-col gap-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold text-brand-600">
                    Soal Nomor {aktif.nomor}
                  </p>
                  <Badge tone="neutral">{LABEL_KATEGORI[aktif.kategori]}</Badge>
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
                <div className="whitespace-pre-wrap text-base leading-relaxed text-slate-800">
                  {aktif.pertanyaan}
                </div>
              ) : null}

              {gambarSoal ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={gambarSoal}
                  alt={`Gambar soal nomor ${aktif.nomor}`}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="max-h-80 w-auto max-w-full rounded-lg border border-neutral-200"
                />
              ) : null}

              <ul className="flex flex-col gap-3">
                {aktif.opsi.map((opsi) => {
                  const dipilih = aktif.opsiDipilihId === opsi.id;
                  const kunci = opsi.nilai === nilaiMaksimal && nilaiMaksimal > 0;
                  const gambarOpsi = urlGambarHttpAman(opsi.gambarUrl);
                  const kelas = kunci
                    ? "border-success-600 bg-success-50"
                    : dipilih
                      ? "border-danger-600 bg-danger-50"
                      : "border-neutral-200 bg-background";
                  return (
                    <li
                      key={opsi.id}
                      className={`flex w-full items-start gap-4 rounded-xl border-2 px-5 py-4 ${kelas}`}
                    >
                      <span
                        className={`flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                          kunci
                            ? "bg-success-600 text-white"
                            : dipilih
                              ? "bg-danger-600 text-white"
                              : "bg-neutral-100 text-neutral-500"
                        }`}
                      >
                        {opsi.label}
                      </span>
                      <div className="min-w-0 flex-1">
                        {opsi.teks.trim() ? (
                          <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-800 sm:text-base">
                            {opsi.teks}
                          </p>
                        ) : null}
                        {gambarOpsi ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={gambarOpsi}
                            alt={`Gambar opsi ${opsi.label}`}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            className={`max-h-48 w-auto max-w-full rounded-lg border border-neutral-200 ${
                              opsi.teks.trim() ? "mt-2" : ""
                            }`}
                          />
                        ) : null}
                        <div className="mt-2 flex flex-wrap gap-1.5">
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

              <div className="rounded-control border border-brand-100 bg-brand-50/60 p-4 sm:p-5">
                <p className="text-sm font-semibold text-brand-700">Pembahasan</p>
                <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-foreground sm:text-base">
                  {aktif.pembahasan}
                </p>
              </div>

              <div className="flex items-center justify-between gap-3">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => pindah(-1)}
                  className="border border-neutral-300 bg-background px-5 text-neutral-600 hover:bg-neutral-50"
                >
                  Sebelumnya
                </Button>
                <span className="text-xs tabular-nums text-neutral-500">
                  {indeksAktif + 1} / {tersaring.length}
                </span>
                <Button type="button" onClick={() => pindah(1)} className="px-6">
                  Berikutnya
                </Button>
              </div>
            </div>
          </Card>
        </div>

        <aside className="hidden lg:flex lg:sticky lg:top-6 lg:flex-col lg:gap-4">
          <div className="rounded-card border border-neutral-200 bg-background p-5 shadow-sm">
            <p className="mb-3 text-sm font-semibold text-neutral-700">Ringkasan</p>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-control bg-success-50 px-2 py-2.5">
                <p className="text-lg font-bold tabular-nums text-success-700">
                  {jumlahBenar}
                </p>
                <p className="text-[11px] font-medium text-success-700">Benar</p>
              </div>
              <div className="rounded-control bg-danger-50 px-2 py-2.5">
                <p className="text-lg font-bold tabular-nums text-danger-700">
                  {jumlahSalah}
                </p>
                <p className="text-[11px] font-medium text-danger-700">Salah</p>
              </div>
              <div className="rounded-control bg-neutral-100 px-2 py-2.5">
                <p className="text-lg font-bold tabular-nums text-neutral-500">
                  {jumlahKosong}
                </p>
                <p className="text-[11px] font-medium text-neutral-500">Kosong</p>
              </div>
            </div>
          </div>

          <div className="rounded-card border border-neutral-200 bg-background p-5 shadow-sm">
            <p className="mb-3 text-sm font-semibold text-neutral-700">
              Daftar Soal
            </p>
            {daftarNomor()}
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 border-t border-neutral-100 pt-4 text-xs text-neutral-500">
              <span className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden
                  className="inline-block size-3 rounded-full border border-success-600/30 bg-success-50"
                />
                Benar
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden
                  className="inline-block size-3 rounded-full border border-danger-600/30 bg-danger-50"
                />
                Salah
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden
                  className="inline-block size-3 rounded-full border border-neutral-200 bg-neutral-100"
                />
                Tidak dijawab
              </span>
              <span className="w-full text-neutral-400">
                Pakai tombol ← → untuk pindah soal.
              </span>
            </div>
          </div>
        </aside>
      </div>

      {gridTerbuka ? (
        <div
          className="fixed inset-0 z-40 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Daftar nomor soal"
        >
          <button
            type="button"
            aria-label="Tutup daftar nomor"
            onClick={() => setGridTerbuka(false)}
            className="absolute inset-0 bg-foreground/40"
          />
          <div
            ref={panelGridRef}
            id="panel-daftar-nomor-pembahasan"
            tabIndex={-1}
            className="absolute inset-x-0 bottom-0 flex max-h-[80dvh] flex-col overflow-y-auto rounded-t-card border-t border-neutral-100 bg-background p-4 shadow-xl outline-none motion-safe:animate-fade-slide-up"
          >
            <div className="mb-3 flex shrink-0 items-center justify-between">
              <h2 className="text-base font-semibold text-foreground">Daftar Soal</h2>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setGridTerbuka(false)}
                autoFocus
              >
                Tutup
              </Button>
            </div>
            {daftarNomor()}
          </div>
        </div>
      ) : null}
    </div>
  );
}
