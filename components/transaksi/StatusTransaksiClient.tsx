"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import type { TransaksiContoh } from "@/lib/data-contoh";
import { formatRupiah, formatTanggalWaktu } from "@/lib/format";
import { Button } from "@/components/ui-ext/Button";
import { Card } from "@/components/ui-ext/Card";

const INFO_STATUS: Record<
  TransaksiContoh["status"],
  {
    judul: string;
    deskripsi: string;
    ikon: string;
    badge: string;
  }
> = {
  diterapkan: {
    judul: "Pembayaran Berhasil",
    deskripsi:
      "Akses paket kamu sudah aktif. Selamat belajar dan semoga sukses di seleksi!",
    ikon: "bg-success-100 text-success-600",
    badge: "bg-success-50 text-success-700 border-success-100",
  },
  pending_user: {
    judul: "Menunggu Verifikasi Akun",
    deskripsi:
      "Pembayaran sudah tercatat. Masuk atau daftar dengan email yang sama agar akses aktif otomatis.",
    ikon: "bg-warning-100 text-warning-600",
    badge: "bg-warning-50 text-warning-700 border-warning-100",
  },
  perlu_cek: {
    judul: "Pembayaran Sedang Dicek",
    deskripsi:
      "Nominal atau email pembayaran perlu diverifikasi admin. Status akan diperbarui otomatis.",
    ikon: "bg-brand-100 text-brand-700",
    badge: "bg-brand-50 text-brand-700 border-brand-100",
  },
};

const LABEL_STATUS: Record<TransaksiContoh["status"], string> = {
  diterapkan: "Aktif",
  pending_user: "Menunggu verifikasi",
  perlu_cek: "Sedang dicek",
};

function keTransaksi(
  baris: {
    id: string;
    ref_id: string;
    message_id: string | null;
    email: string | null;
    jumlah: number | null;
    status: string;
    jenis?: string;
    tryout_id?: string | null;
    created_at: string;
    diterapkan_at: string | null;
  },
  judulTryout: string | null = null,
): TransaksiContoh {
  return {
    id: baris.id,
    refId: baris.ref_id,
    messageId: baris.message_id ?? "",
    email: baris.email ?? "",
    jumlah: baris.jumlah ?? 0,
    status: baris.status as TransaksiContoh["status"],
    jenis: baris.jenis as TransaksiContoh["jenis"],
    tryoutId: baris.tryout_id ?? null,
    tryoutJudul: baris.tryout_id ? judulTryout : null,
    createdAt: baris.created_at,
    diterapkanAt: baris.diterapkan_at,
  };
}

function StatusStepper({ final }: { final: boolean }) {
  const langkah = [
    { label: "Pembayaran Masuk", state: "done" },
    { label: "Verifikasi", state: final ? "done" : "current" },
    { label: "Akses Aktif", state: final ? "done" : "upcoming" },
  ] as const;

  return (
    <ol className="flex items-start gap-2 sm:gap-4">
      {langkah.map((item, indeks) => {
        const terakhir = indeks === langkah.length - 1;
        return (
          <li key={item.label} className="flex flex-1 items-center">
            <div className="flex min-w-[72px] flex-col items-center gap-2 text-center">
              <span
                className={`flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                  item.state === "done"
                    ? "bg-brand-600 text-white"
                    : item.state === "current"
                      ? "bg-warning-600 text-white"
                      : "bg-neutral-200 text-neutral-500"
                }`}
              >
                {item.state === "done" ? "✓" : indeks + 1}
              </span>
              <span
                className={`text-[11px] leading-tight sm:text-xs ${
                  item.state === "upcoming"
                    ? "text-neutral-400"
                    : "font-medium text-neutral-600"
                }`}
              >
                {item.label}
              </span>
            </div>
            {!terakhir ? (
              <span
                className={`mx-1 h-0.5 flex-1 rounded-full sm:mx-2 ${
                  item.state === "done" ? "bg-brand-600" : "bg-neutral-200"
                }`}
              />
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}

export function StatusTransaksiClient({
  awal,
}: {
  awal: TransaksiContoh;
}) {
  const [trx, setTrx] = useState<TransaksiContoh>(awal);
  const [memeriksa, setMemeriksa] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);
  const [tersalin, setTersalin] = useState(false);
  const [pollingBerhenti, setPollingBerhenti] = useState(false);
  const statusRef = useRef<TransaksiContoh["status"]>(awal.status);
  const timerSalinRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const muatUlang = useCallback(async () => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("transaksi")
      .select(
        "id, ref_id, message_id, email, jumlah, status, jenis, tryout_id, created_at, diterapkan_at",
      )
      .eq("ref_id", awal.refId)
      .maybeSingle();
    if (error) {
      setGalat("Status belum bisa dicek. Koneksi sedang bermasalah.");
      return;
    }
    if (data) {
      const baru = keTransaksi(data, awal.tryoutJudul ?? null);
      statusRef.current = baru.status;
      setTrx(baru);
      setGalat(null);
    }
  }, [awal.refId, awal.tryoutJudul]);

  useEffect(() => {
    const supabase = createClient();
    let aktif = true;
    const mulai = Date.now();

    const channel = supabase
      .channel(`status-transaksi:${awal.refId}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "transaksi",
        },
        () => {
          void muatUlang();
        },
      )
      .subscribe();

    const interval = window.setInterval(() => {
      if (!aktif || statusRef.current === "diterapkan") return;
      if (Date.now() - mulai > 10 * 60 * 1000) {
        setPollingBerhenti(true);
        window.clearInterval(interval);
        return;
      }
      void muatUlang();
    }, 5000);

    return () => {
      aktif = false;
      window.clearInterval(interval);
      if (timerSalinRef.current) clearTimeout(timerSalinRef.current);
      void supabase.removeChannel(channel);
    };
  }, [awal.refId, muatUlang]);

  async function cekSekarang() {
    if (memeriksa) return;
    setMemeriksa(true);
    await muatUlang();
    setMemeriksa(false);
  }

  async function salinRef() {
    try {
      await navigator.clipboard.writeText(trx.refId);
      setTersalin(true);
      if (timerSalinRef.current) clearTimeout(timerSalinRef.current);
      timerSalinRef.current = setTimeout(() => setTersalin(false), 2000);
    } catch {
      // Clipboard tidak tersedia; Ref ID tetap bisa diseleksi manual.
    }
  }

  const final = trx.status === "diterapkan";
  const info = INFO_STATUS[trx.status];

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-5">
      <Link
        href="/transaksi"
        className="self-start text-sm font-medium text-neutral-600 transition-colors hover:text-brand-700"
      >
        ← Kembali ke riwayat transaksi
      </Link>

      <Card className="flex flex-col gap-6 rounded-2xl border-neutral-200 p-6 shadow-sm sm:p-8">
        <div className="flex flex-col items-center gap-3 text-center">
          <span
            className={`flex size-14 items-center justify-center rounded-full text-2xl font-bold ${info.ikon}`}
            aria-hidden
          >
            {final ? "✓" : trx.status === "pending_user" ? "…" : "!"}
          </span>
          <span
            className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${info.badge}`}
          >
            {LABEL_STATUS[trx.status]}
          </span>
          <h1 className="font-display text-2xl font-extrabold text-slate-800">
            {info.judul}
          </h1>
          <p className="max-w-md text-sm leading-relaxed text-neutral-600">
            {info.deskripsi}
          </p>
        </div>

        <StatusStepper final={final} />

        <div className="rounded-2xl bg-neutral-50 p-4">
          <dl className="grid gap-3 text-sm sm:grid-cols-[140px_minmax(0,1fr)]">
            <dt className="text-neutral-500">Ref ID</dt>
            <dd className="flex min-w-0 flex-wrap items-center gap-2">
              <span className="break-all font-mono text-xs text-foreground">
                {trx.refId}
              </span>
              <button
                type="button"
                onClick={() => void salinRef()}
                className="inline-flex h-7 items-center rounded-full border border-neutral-200 bg-white px-2.5 text-xs font-medium text-neutral-600 transition-colors hover:border-brand-200 hover:text-brand-700"
              >
                {tersalin ? "Tersalin" : "Salin"}
              </button>
            </dd>
            <dt className="text-neutral-500">Produk</dt>
            <dd className="text-foreground">
              {trx.jenis === "eceran" ? "1 Paket Soal" : "Paket Lengkap"}
              {trx.jenis === "eceran" && trx.tryoutJudul ? (
                <span className="block text-xs text-neutral-500">
                  {trx.tryoutJudul}
                </span>
              ) : null}
            </dd>
            <dt className="text-neutral-500">Nominal</dt>
            <dd className="font-semibold tabular-nums text-foreground">
              {formatRupiah(trx.jumlah)}
            </dd>
            <dt className="text-neutral-500">Metode</dt>
            <dd className="text-foreground">Lynk.id</dd>
            <dt className="text-neutral-500">Email</dt>
            <dd className="break-all text-foreground">{trx.email || "-"}</dd>
            <dt className="text-neutral-500">Waktu Masuk</dt>
            <dd className="text-foreground">
              {formatTanggalWaktu(trx.createdAt)}
            </dd>
            <dt className="text-neutral-500">Aktif Sejak</dt>
            <dd className="text-foreground">
              {trx.diterapkanAt ? formatTanggalWaktu(trx.diterapkanAt) : "-"}
            </dd>
          </dl>
        </div>

        {galat ? (
          <p
            role="alert"
            className="rounded-xl border border-danger-100 bg-danger-50 px-3 py-2 text-sm text-danger-700"
          >
            {galat}
          </p>
        ) : null}

        {!final ? (
          <p
            role="status"
            aria-live="polite"
            className="flex items-center gap-2 text-xs text-neutral-500"
          >
            <span
              aria-hidden
              className={`size-2 rounded-full ${
                pollingBerhenti ? "bg-neutral-400" : "animate-pulse bg-warning-600"
              }`}
            />
            {pollingBerhenti
              ? "Pemeriksaan otomatis berhenti. Klik Cek status sekarang."
              : "Memeriksa status otomatis setiap 5 detik…"}
          </p>
        ) : (
          <p className="text-xs text-neutral-500">Status sudah final.</p>
        )}

        <div className="flex flex-wrap justify-center gap-2">
          {!final ? (
            <Button
              type="button"
              variant="secondary"
              loading={memeriksa}
              disabled={memeriksa}
              onClick={() => void cekSekarang()}
            >
              {memeriksa ? "Memeriksa…" : "Cek status sekarang"}
            </Button>
          ) : (
            <>
              <Link
                href="/dashboard"
                className="inline-flex h-11 items-center justify-center rounded-control bg-brand-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
              >
                Ke Dashboard
              </Link>
              <Link
                href="/riwayat"
                className="inline-flex h-11 items-center justify-center rounded-control bg-brand-50 px-5 text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-100"
              >
                Lihat Riwayat Tryout
              </Link>
            </>
          )}
        </div>
      </Card>
    </div>
  );
}
