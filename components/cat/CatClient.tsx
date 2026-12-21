"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { rpcSelesaikanTryout, rpcSimpanJawaban } from "@/lib/rpc";
import {
  buatAntreanJawaban,
  muatAntreanTersimpan,
  type AntreanJawaban,
  type InfoStatusAntrean,
  type ItemJawaban,
} from "@/lib/answer-queue";
import type { SoalSesi } from "@/lib/validation/cat";
import { urlGambarHttpAman } from "@/lib/gambar-soal";
import { Badge } from "@/components/ui-ext/Badge";
import { Button } from "@/components/ui-ext/Button";
import { Card } from "@/components/ui-ext/Card";
import { Modal } from "@/components/ui-ext/Modal";
import { Toast } from "@/components/ui-ext/Toast";
import { GridNomor, type JawabanPeserta } from "@/components/cat/GridNomor";
import { useDeteksiTabGanda } from "@/components/cat/useDeteksiTabGanda";

export type CatClientProps = {
  sesiId: string;
  judul: string;
  soal: SoalSesi[];
  batasWaktuIso: string;
  sekarangServerIso: string;
  sisaDetikAwal: number;
};

type ToastState = {
  id: number;
  pesan: string;
  tone: "success" | "danger" | "warning";
} | null;

const LABEL_KATEGORI: Record<SoalSesi["kategori"], string> = {
  twk: "TWK",
  tiu: "TIU",
  tkp: "TKP",
};

function duaDigit(angka: number) {
  return String(angka).padStart(2, "0");
}

function formatSisa(detik: number) {
  const jam = Math.floor(detik / 3600);
  const menit = Math.floor((detik % 3600) / 60);
  const sisa = detik % 60;
  if (jam > 0) return `${jam}:${duaDigit(menit)}:${duaDigit(sisa)}`;
  return `${duaDigit(menit)}:${duaDigit(sisa)}`;
}

function coba<T>(fn: () => T, cadangan: T): T {
  try {
    return fn();
  } catch {
    return cadangan;
  }
}

function labelStatus(info: InfoStatusAntrean) {
  switch (info.status) {
    case "menyimpan":
      return { teks: "Menyimpan jawaban…", warna: "bg-warning-600", teksWarna: "text-warning-700" };
    case "menunggu":
      return { teks: "Menunggu dikirim…", warna: "bg-warning-600", teksWarna: "text-warning-700" };
    case "offline":
      return {
        teks: "Offline — jawaban akan dikirim saat online",
        warna: "bg-danger-600",
        teksWarna: "text-danger-700",
      };
    case "gagal":
      return {
        teks: "Gagal menyimpan — mencoba lagi…",
        warna: "bg-danger-600",
        teksWarna: "text-danger-700",
      };
    default:
      return { teks: "Semua jawaban tersimpan", warna: "bg-success-600", teksWarna: "text-success-700" };
  }
}

export function CatClient({
  sesiId,
  judul,
  soal,
  batasWaktuIso,
  sekarangServerIso,
  sisaDetikAwal,
}: CatClientProps) {
  const router = useRouter();
  const tabGanda = useDeteksiTabGanda(sesiId);

  const jawabanAwal = useMemo(() => {
    const awal: Record<string, JawabanPeserta> = {};
    for (const s of soal) {
      awal[s.soal_id] = { opsiId: s.opsi_dipilih ?? null, ragu: s.ragu };
    }
    return awal;
  }, [soal]);

  const [jawaban, setJawaban] = useState<Record<string, JawabanPeserta>>(jawabanAwal);
  const jawabanRef = useRef(jawaban);
  const [indeks, setIndeks] = useState(0);
  const indeksRef = useRef(0);
  const [sisaDetik, setSisaDetik] = useState(sisaDetikAwal);
  const [statusAntrean, setStatusAntrean] = useState<InfoStatusAntrean>({
    status: "tersimpan",
    sisa: 0,
  });
  const [waktuHabis, setWaktuHabis] = useState(false);
  const waktuHabisRef = useRef(false);
  const [mengakhiri, setMengakhiri] = useState(false);
  const [pesanGagalAkhir, setPesanGagalAkhir] = useState<string | null>(null);
  const [modalSelesai, setModalSelesai] = useState(false);
  const [gridTerbuka, setGridTerbuka] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);

  const selesaiRef = useRef(false);
  const antreanRef = useRef<AntreanJawaban | null>(null);
  const supabaseRef = useRef<ReturnType<typeof createClient> | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const statusSebelumRef = useRef<string | null>(null);
  const pernahTampilRef = useRef(false);

  const tampilToast = useCallback(
    (pesan: string, tone: "success" | "danger" | "warning") => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      setToast({ id: Date.now(), pesan, tone });
      toastTimerRef.current = setTimeout(() => setToast(null), 3000);
    },
    [],
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const akhiriUjian = useCallback(
    async (otomatis: boolean) => {
      if (selesaiRef.current) return;
      selesaiRef.current = true;
      setMengakhiri(true);
      setPesanGagalAkhir(null);
      setModalSelesai(false);

      try {
        const antrean = antreanRef.current;
        if (antrean) {
          const lunas = await antrean.tungguKosong(otomatis ? 8000 : 15000);
          if (!lunas && !otomatis) {
            selesaiRef.current = false;
            setMengakhiri(false);
            const pesan =
              "Masih ada jawaban yang belum tersimpan. Periksa koneksi, lalu coba lagi.";
            setPesanGagalAkhir(pesan);
            tampilToast(pesan, "danger");
            return;
          }
        }

        const supabase = supabaseRef.current ?? createClient();
        const hasil = await rpcSelesaikanTryout(supabase, sesiId);
        if (!hasil.ok) {
          if (hasil.kode === "SESI_TIDAK_ADA") {
            router.replace("/dashboard");
            return;
          }
          selesaiRef.current = false;
          setMengakhiri(false);
          setPesanGagalAkhir(hasil.pesan);
          tampilToast(hasil.pesan, "danger");
          return;
        }

        router.replace(`/hasil/${sesiId}`);
        router.refresh();
      } catch {
        selesaiRef.current = false;
        setMengakhiri(false);
        const pesan = "Gagal menyelesaikan tryout. Coba lagi sebentar lagi.";
        setPesanGagalAkhir(pesan);
        tampilToast(pesan, "danger");
      }
    },
    [router, sesiId, tampilToast],
  );
  const akhiriRef = useRef(akhiriUjian);

  useEffect(() => {
    akhiriRef.current = akhiriUjian;
  }, [akhiriUjian]);

  useEffect(() => {
    const storageKey = `antrean-jawaban:${sesiId}`;
    const penyimpanan = coba<Storage | null>(() => window.sessionStorage, null);

    const tertunda = muatAntreanTersimpan(storageKey, penyimpanan);
    if (tertunda.length > 0) {
      const gabungan = { ...jawabanRef.current };
      for (const item of tertunda) {
        gabungan[item.soalId] = { opsiId: item.opsiId, ragu: item.ragu };
      }
      jawabanRef.current = gabungan;
      setJawaban(gabungan);
    }

    const supabase = createClient();
    supabaseRef.current = supabase;

    const antrean = buatAntreanJawaban({
      kunciPenyimpanan: storageKey,
      penyimpanan,
      simpan: async (item: ItemJawaban) => {
        const hasil = await rpcSimpanJawaban(supabase, {
          sesiId,
          soalId: item.soalId,
          opsiId: item.opsiId,
          ragu: item.ragu,
        });
        return hasil.ok ? { ok: true } : { ok: false, kode: hasil.kode, pesan: hasil.pesan };
      },
      onStatus: (info) => {
        setStatusAntrean(info);
        const sebelum = statusSebelumRef.current;
        statusSebelumRef.current = info.status;
        if (
          info.status === "tersimpan" &&
          (sebelum === "menyimpan" ||
            sebelum === "menunggu" ||
            sebelum === "gagal" ||
            sebelum === "offline")
        ) {
          tampilToast("Semua jawaban tersimpan.", "success");
        }
      },
      onWaktuHabis: () => {
        waktuHabisRef.current = true;
        setWaktuHabis(true);
        void akhiriRef.current(true);
      },
      onGagalPermanen: (kode, pesan) => {
        if (kode === "SUDAH_SELESAI") {
          selesaiRef.current = true;
          router.replace(`/hasil/${sesiId}`);
          return;
        }
        if (kode === "SESI_TIDAK_ADA") {
          selesaiRef.current = true;
          router.replace("/dashboard");
          return;
        }
        if (kode === "HARUS_LOGIN") {
          selesaiRef.current = true;
          router.replace("/login");
          return;
        }
        tampilToast(pesan, "danger");
      },
    });

    antreanRef.current = antrean;
    supabaseRef.current = supabase;

    return () => {
      antrean.hancurkan();
      if (antreanRef.current === antrean) antreanRef.current = null;
    };
  }, [router, sesiId, tampilToast]);

  useEffect(() => {
    const sisaMs = Math.max(
      0,
      new Date(batasWaktuIso).getTime() - new Date(sekarangServerIso).getTime(),
    );
    const deadline = Date.now() + sisaMs;
    let sudahSelesai = false;

    function hitung() {
      const sisa = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setSisaDetik(sisa);
      if (sisa === 0 && !sudahSelesai) {
        sudahSelesai = true;
        waktuHabisRef.current = true;
        setWaktuHabis(true);
        void akhiriRef.current(true);
      }
    }

    hitung();
    const id = window.setInterval(hitung, 500);
    return () => window.clearInterval(id);
  }, [batasWaktuIso, sekarangServerIso]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const posisiTersimpan = coba(() => {
        const mentah = window.sessionStorage.getItem(`posisi-soal:${sesiId}`);
        if (!mentah) return 0;
        const angka = Number(mentah);
        return Number.isInteger(angka) ? angka : 0;
      }, 0);
      if (posisiTersimpan > 0 && posisiTersimpan < soal.length) {
        indeksRef.current = posisiTersimpan;
        setIndeks(posisiTersimpan);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [sesiId, soal.length]);

  useEffect(() => {
    if (!pernahTampilRef.current) {
      pernahTampilRef.current = true;
      return;
    }
    const el = document.getElementById("soal-view");
    if (!el) return;
    const kurangiGerak = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: kurangiGerak ? "auto" : "smooth", block: "start" });
  }, [indeks]);

  const pindahKe = useCallback(
    (target: number) => {
      const baru = Math.min(Math.max(target, 0), soal.length - 1);
      if (baru === indeksRef.current) return;
      indeksRef.current = baru;
      setIndeks(baru);
      coba(() => window.sessionStorage.setItem(`posisi-soal:${sesiId}`, String(baru)), undefined);
    },
    [sesiId, soal.length],
  );

  const ubahJawaban = useCallback(
    (soalId: string, ubah: (lama: JawabanPeserta) => JawabanPeserta) => {
      if (waktuHabisRef.current || selesaiRef.current) return;
      const lama = jawabanRef.current[soalId] ?? { opsiId: null, ragu: false };
      const baru = ubah(lama);
      const gabungan = { ...jawabanRef.current, [soalId]: baru };
      jawabanRef.current = gabungan;
      setJawaban(gabungan);
      antreanRef.current?.kirim({
        soalId,
        opsiId: baru.opsiId,
        ragu: baru.ragu,
      });
    },
    [],
  );

  const pilihOpsi = useCallback(
    (soalId: string, opsiId: string) => {
      ubahJawaban(soalId, (lama) => ({ ...lama, opsiId }));
    },
    [ubahJawaban],
  );

  const toggleRagu = useCallback(
    (soalId: string) => {
      ubahJawaban(soalId, (lama) => ({ ...lama, ragu: !lama.ragu }));
    },
    [ubahJawaban],
  );

  const soalAktif = soal[indeks];
  const jawabanAktif = jawaban[soalAktif.soal_id] ?? { opsiId: null, ragu: false };

  useEffect(() => {
    if (!gridTerbuka) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setGridTerbuka(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [gridTerbuka]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target) {
        const tag = target.tagName;
        if (
          tag === "INPUT" ||
          tag === "TEXTAREA" ||
          tag === "SELECT" ||
          target.isContentEditable
        ) {
          return;
        }
      }
      if (modalSelesai || gridTerbuka) return;

      if (event.key === "ArrowRight") {
        event.preventDefault();
        pindahKe(indeksRef.current + 1);
        return;
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        pindahKe(indeksRef.current - 1);
        return;
      }

      const soalKini = soal[indeksRef.current] ?? soal[0];
      if (!soalKini) return;
      const huruf = event.key.toUpperCase();
      if (huruf.length === 1 && "ABCDE".includes(huruf)) {
        if (waktuHabis || mengakhiri) return;
        const opsi = soalKini.opsi.find((o) => o.label === huruf);
        if (opsi) {
          event.preventDefault();
          pilihOpsi(soalKini.soal_id, opsi.id);
        }
        return;
      }
      if (huruf === "R") {
        if (waktuHabis || mengakhiri) return;
        event.preventDefault();
        toggleRagu(soalKini.soal_id);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    modalSelesai,
    gridTerbuka,
    waktuHabis,
    mengakhiri,
    soal,
    pindahKe,
    pilihOpsi,
    toggleRagu,
  ]);

  const jumlahDijawab = useMemo(
    () => Object.values(jawaban).filter((j) => j.opsiId !== null).length,
    [jawaban],
  );
  const jumlahRagu = useMemo(
    () => Object.values(jawaban).filter((j) => j.ragu).length,
    [jawaban],
  );
  const jumlahKosong = soal.length - jumlahDijawab;

  const status = labelStatus(statusAntrean);
  const gambarSoal = urlGambarHttpAman(soalAktif.gambar_url);
  const terkunci = waktuHabis || mengakhiri;
  const waktuMepet = sisaDetik <= 300;

  return (
    <div className="flex flex-col gap-4">
      <div className="sticky top-0 z-40 -mx-4 border-b border-neutral-200 bg-background/95 px-4 py-3 shadow-sm backdrop-blur md:-mx-6 md:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="truncate text-base font-semibold text-foreground">{judul}</h1>
            <p className="text-xs text-neutral-500">
              Soal {indeks + 1} dari {soal.length} · {jumlahDijawab} dijawab
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div
              role="timer"
              aria-label={`Sisa waktu ${formatSisa(sisaDetik)}`}
              className={`rounded-control px-3 py-1.5 font-mono text-base font-semibold tabular-nums ${
                waktuMepet ? "bg-danger-50 text-danger-700" : "bg-brand-50 text-brand-700"
              }`}
            >
              {formatSisa(sisaDetik)}
            </div>
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={() => setModalSelesai(true)}
              loading={mengakhiri}
              disabled={mengakhiri}
            >
              {mengakhiri ? "Menyelesaikan…" : "Selesai"}
            </Button>
          </div>
        </div>

        <div className="mt-2 flex items-center justify-between gap-3">
          <p
            role="status"
            aria-live="polite"
            className={`flex items-center gap-1.5 text-xs font-medium ${status.teksWarna}`}
          >
            <span aria-hidden className={`size-2 rounded-full ${status.warna}`} />
            {status.teks}
          </p>
          <button
            type="button"
            onClick={() => setGridTerbuka(true)}
            className="rounded-control border border-neutral-200 bg-background px-3 py-1.5 text-xs font-medium text-foreground hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 lg:hidden"
          >
            Nomor soal ({jumlahDijawab}/{soal.length})
          </button>
        </div>
      </div>

      {tabGanda ? (
        <div
          role="alert"
          className="rounded-control border border-warning-200 bg-warning-50 px-3 py-2 text-sm text-warning-700"
        >
          Ujian sedang dibuka di tab atau perangkat lain. Jawaban di tab ini bisa saling
          menimpa—gunakan satu tab saja.
        </div>
      ) : null}

      {waktuHabis ? (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 rounded-control border border-danger-100 bg-danger-50 px-3 py-2 text-sm text-danger-700"
        >
          <span>
            Waktu habis.{" "}
            {mengakhiri
              ? "Menyelesaikan tryout…"
              : (pesanGagalAkhir ?? "Menyelesaikan tryout…")}
          </span>
          {!mengakhiri && pesanGagalAkhir ? (
            <Button type="button" size="sm" onClick={() => void akhiriUjian(true)}>
              Coba selesaikan
            </Button>
          ) : null}
        </div>
      ) : pesanGagalAkhir ? (
        <p
          role="alert"
          className="rounded-control border border-danger-100 bg-danger-50 px-3 py-2 text-sm text-danger-700"
        >
          {pesanGagalAkhir}
        </p>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_240px]">
        <section id="soal-view" className="flex scroll-mt-28 flex-col gap-4">
          <Card className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Badge tone="brand">{LABEL_KATEGORI[soalAktif.kategori]}</Badge>
                <span className="text-sm font-medium text-neutral-500">
                  Soal {soalAktif.nomor}
                </span>
              </div>
              <Button
                type="button"
                variant={jawabanAktif.ragu ? "secondary" : "ghost"}
                size="sm"
                onClick={() => toggleRagu(soalAktif.soal_id)}
                aria-pressed={jawabanAktif.ragu}
                disabled={terkunci}
              >
                {jawabanAktif.ragu ? "Ditandai ragu" : "Tandai ragu"}
              </Button>
            </div>

            {soalAktif.pertanyaan.trim() ? (
              <div className="whitespace-pre-wrap text-base leading-relaxed text-foreground">
                {soalAktif.pertanyaan}
              </div>
            ) : null}

            {gambarSoal ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={gambarSoal}
                alt={`Gambar soal nomor ${soalAktif.nomor}`}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="max-h-80 w-auto max-w-full rounded-control border border-neutral-100"
              />
            ) : null}

            <div className="flex flex-col gap-2" role="group" aria-label="Pilihan jawaban">
              {soalAktif.opsi.map((opsi) => {
                const dipilih = jawabanAktif.opsiId === opsi.id;
                const gambarOpsi = urlGambarHttpAman(opsi.gambar_url);
                return (
                  <button
                    key={opsi.id}
                    type="button"
                    onClick={() => pilihOpsi(soalAktif.soal_id, opsi.id)}
                    disabled={terkunci}
                    aria-pressed={dipilih}
                    className={`flex w-full items-start gap-3 rounded-control border px-3 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 disabled:cursor-not-allowed disabled:opacity-60 ${
                      dipilih
                        ? "border-brand-500 bg-brand-50 text-brand-700"
                        : "border-neutral-200 bg-background text-foreground hover:border-brand-200 hover:bg-brand-50/40"
                    }`}
                  >
                    <span
                      aria-hidden
                      className={`mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                        dipilih
                          ? "bg-brand-600 text-white"
                          : "border border-neutral-200 bg-background text-neutral-500"
                      }`}
                    >
                      {opsi.label}
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-2">
                      {opsi.teks.trim() ? (
                        <span className="whitespace-pre-wrap text-sm leading-relaxed">
                          {opsi.teks}
                        </span>
                      ) : null}
                      {gambarOpsi ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={gambarOpsi}
                          alt={`Gambar opsi ${opsi.label}`}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="max-h-48 w-auto max-w-full rounded-control border border-neutral-100"
                        />
                      ) : null}
                    </span>
                  </button>
                );
              })}
            </div>
          </Card>

          <div className="flex items-center justify-between gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => pindahKe(indeks - 1)}
              disabled={indeks === 0}
            >
              Sebelumnya
            </Button>
            <span className="hidden text-center text-xs text-neutral-500 sm:block">
              ← → pindah soal · A–E pilih · R ragu
            </span>
            <Button
              type="button"
              onClick={() => pindahKe(indeks + 1)}
              disabled={indeks === soal.length - 1}
            >
              Berikutnya
            </Button>
          </div>
        </section>

        <aside className="hidden lg:block">
          <div className="sticky top-28">
            <Card className="flex max-h-[calc(100dvh-10.5rem)] flex-col gap-3">
              <h2 className="shrink-0 text-sm font-semibold text-foreground">Nomor soal</h2>
              <GridNomor
                soal={soal}
                indeks={indeks}
                jawaban={jawaban}
                onPilih={pindahKe}
              />
            </Card>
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
          <div className="absolute inset-x-0 bottom-0 flex max-h-[80dvh] flex-col overflow-hidden rounded-t-card border-t border-neutral-100 bg-background p-4 shadow-xl motion-safe:animate-fade-slide-up">
            <div className="mb-3 flex shrink-0 items-center justify-between">
              <h2 className="text-base font-semibold text-foreground">Nomor soal</h2>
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
            <GridNomor
              soal={soal}
              indeks={indeks}
              jawaban={jawaban}
              onPilih={(i) => {
                pindahKe(i);
                setGridTerbuka(false);
              }}
            />
          </div>
        </div>
      ) : null}

      <Modal
        open={modalSelesai}
        onClose={() => {
          if (!mengakhiri) setModalSelesai(false);
        }}
        title="Selesaikan tryout?"
      >
        <div className="flex flex-col gap-4">
          <p className="text-sm text-neutral-500">
            Jawaban yang sudah dipilih tidak bisa diubah setelah tryout diselesaikan.
          </p>
          <ul className="flex flex-col gap-1 rounded-control bg-neutral-100 px-3 py-2 text-sm text-foreground">
            <li>
              Dijawab: <strong>{jumlahDijawab}</strong> dari {soal.length}
            </li>
            <li>
              Belum dijawab: <strong>{jumlahKosong}</strong>
            </li>
            <li>
              Ditandai ragu: <strong>{jumlahRagu}</strong>
            </li>
          </ul>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setModalSelesai(false)}
              disabled={mengakhiri}
            >
              Kembali
            </Button>
            <Button
              type="button"
              variant="danger"
              onClick={() => void akhiriUjian(false)}
              loading={mengakhiri}
              disabled={mengakhiri}
            >
              {mengakhiri ? "Menyimpan…" : "Ya, selesaikan"}
            </Button>
          </div>
        </div>
      </Modal>

      {toast ? <Toast key={toast.id} pesan={toast.pesan} tone={toast.tone} /> : null}
    </div>
  );
}
