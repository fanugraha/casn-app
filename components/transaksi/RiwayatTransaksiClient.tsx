"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { TransaksiContoh } from "@/lib/data-contoh";
import { formatRupiah, formatTanggalWaktu } from "@/lib/format";
import { Card } from "@/components/ui-ext/Card";

type Filter = "semua" | "diterapkan" | "menunggu" | "perlu_cek";

const STATUS_PESERTA: Record<
  TransaksiContoh["status"],
  { label: string; badge: string; bar: string }
> = {
  diterapkan: {
    label: "Berhasil",
    badge: "bg-success-100 text-success-700",
    bar: "bg-success-600",
  },
  pending_user: {
    label: "Menunggu Verifikasi",
    badge: "bg-warning-100 text-warning-700",
    bar: "bg-warning-600",
  },
  perlu_cek: {
    label: "Sedang Dicek",
    badge: "bg-brand-100 text-brand-700",
    bar: "bg-brand-600",
  },
};

const TABS: { key: Filter; label: string }[] = [
  { key: "semua", label: "Semua" },
  { key: "diterapkan", label: "Berhasil" },
  { key: "menunggu", label: "Menunggu Verifikasi" },
  { key: "perlu_cek", label: "Sedang Dicek" },
];

const BARCODE = [3, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1, 2, 1, 3, 1, 2, 2, 1, 3, 1];

function cocokFilter(trx: TransaksiContoh, filter: Filter) {
  if (filter === "semua") return true;
  if (filter === "menunggu") return trx.status === "pending_user";
  return trx.status === filter;
}

function Barcode() {
  return (
    <div
      aria-hidden
      className="flex h-5 items-end gap-[2px] text-brand-700"
    >
      {BARCODE.map((lebar, i) => (
        <span
          key={i}
          className="bg-current opacity-25"
          style={{ width: lebar, height: i % 3 === 0 ? "100%" : "65%" }}
        />
      ))}
    </div>
  );
}

export function RiwayatTransaksiClient({
  daftar,
}: {
  daftar: TransaksiContoh[];
}) {
  const [tab, setTab] = useState<Filter>("semua");
  const [urut, setUrut] = useState<"baru" | "lama">("baru");

  const stats = useMemo(() => {
    const menunggu = daftar.filter(
      (trx) => trx.status === "pending_user" || trx.status === "perlu_cek",
    ).length;
    const totalDibelanjakan = daftar
      .filter((trx) => trx.status === "diterapkan")
      .reduce((jumlah, trx) => jumlah + trx.jumlah, 0);
    return { total: daftar.length, menunggu, totalDibelanjakan };
  }, [daftar]);

  const tersaring = useMemo(() => {
    const data = daftar.filter((trx) => cocokFilter(trx, tab));
    return [...data].sort((a, b) => {
      const selisih =
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      return urut === "baru" ? -selisih : selisih;
    });
  }, [daftar, tab, urut]);

  const kosong = {
    semua: {
      judul: "Belum ada transaksi",
      deskripsi:
        "Transaksi pembelian Paket Lengkap atau 1 Tryout akan muncul di sini.",
      cta: true,
    },
    diterapkan: {
      judul: "Belum ada transaksi berhasil",
      deskripsi: "Transaksi yang sudah aktif akan muncul di sini.",
      cta: true,
    },
    menunggu: {
      judul: "Tidak ada yang menunggu verifikasi",
      deskripsi: "Semua transaksimu sudah selesai diproses.",
      cta: false,
    },
    perlu_cek: {
      judul: "Tidak ada transaksi yang dicek",
      deskripsi: "Tidak ada pembayaran yang sedang ditinjau admin.",
      cta: false,
    },
  }[tab];

  return (
    <div className="flex flex-col gap-6">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-700 via-brand-600 to-orange-600 px-5 py-6 text-white shadow-sm sm:px-7">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-8 -top-10 size-48 rounded-full bg-white/10 blur-3xl"
        />
        <div className="relative">
          <h1 className="font-display text-2xl font-extrabold sm:text-3xl">
            Riwayat Transaksi
          </h1>
          <p className="mb-5 mt-1 text-sm text-white/75">
            Pantau status pembayaran paket dan tryout kamu.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2.5 rounded-xl bg-white/10 px-4 py-2.5">
              <div>
                <p className="text-[11px] leading-none text-white/70">
                  Total Transaksi
                </p>
                <p className="mt-0.5 font-bold leading-tight">
                  {stats.total}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setTab("menunggu")}
              className={`flex items-center gap-2.5 rounded-xl px-4 py-2.5 text-left transition ${
                stats.menunggu > 0
                  ? "bg-white text-warning-700"
                  : "bg-white/10 text-white hover:bg-white/20"
              }`}
            >
              <div>
                <p
                  className={`text-[11px] leading-none ${
                    stats.menunggu > 0 ? "text-warning-600" : "text-white/70"
                  }`}
                >
                  Menunggu
                </p>
                <p
                  className={`mt-0.5 font-bold leading-tight ${
                    stats.menunggu > 0 ? "text-warning-700" : "text-white"
                  }`}
                >
                  {stats.menunggu}
                </p>
              </div>
            </button>
            <div className="flex items-center gap-2.5 rounded-xl bg-white/10 px-4 py-2.5">
              <div>
                <p className="text-[11px] leading-none text-white/70">
                  Total Dibelanjakan
                </p>
                <p className="mt-0.5 font-bold leading-tight">
                  {formatRupiah(stats.totalDibelanjakan)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {TABS.map((item) => {
            const aktif = tab === item.key;
            const jumlah = daftar.filter((trx) =>
              cocokFilter(trx, item.key),
            ).length;
            return (
              <button
                key={item.key}
                type="button"
                aria-pressed={aktif}
                onClick={() => setTab(item.key)}
                className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-4 text-sm font-semibold transition-colors whitespace-nowrap ${
                  aktif
                    ? "border-brand-600 bg-brand-600 text-white"
                    : "border-neutral-200 bg-white text-neutral-600 hover:border-brand-200"
                }`}
              >
                {item.label}
                <span className="text-xs tabular-nums opacity-75">
                  {jumlah}
                </span>
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => setUrut((sebelumnya) => (sebelumnya === "baru" ? "lama" : "baru"))}
          className="inline-flex h-9 shrink-0 items-center justify-center rounded-lg border border-neutral-200 bg-white px-3.5 text-sm font-medium text-neutral-600 transition-colors hover:border-brand-200 hover:text-brand-700"
        >
          Urutkan: {urut === "baru" ? "Terbaru" : "Terlama"}
        </button>
      </div>

      {tersaring.length === 0 ? (
        <Card className="flex flex-col items-center gap-2 py-10 text-center">
          <h2 className="text-base font-bold text-slate-800">
            {kosong.judul}
          </h2>
          <p className="max-w-sm text-sm text-neutral-500">
            {kosong.deskripsi}
          </p>
          {kosong.cta ? (
            <Link
              href="/dashboard"
              className="mt-2 inline-flex h-10 items-center justify-center rounded-lg bg-brand-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
            >
              Lihat Paket di Dashboard
            </Link>
          ) : null}
        </Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {tersaring.map((trx) => {
            const status = STATUS_PESERTA[trx.status];
            return (
              <Card
                key={trx.id}
                className="flex flex-col overflow-hidden border-neutral-200 p-0 shadow-sm transition hover:shadow-md"
              >
                <div className={`h-1.5 w-full ${status.bar}`} />
                <div className="flex flex-1 flex-col gap-4 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${status.badge}`}
                      >
                        {status.label}
                      </span>
                      <p className="mt-2 text-sm font-bold text-slate-800">
                        {trx.jenis === "eceran"
                          ? `1 Paket Soal${trx.tryoutJudul ? ` — ${trx.tryoutJudul}` : ""}`
                          : "Paket Lengkap"}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-neutral-500">
                        {trx.refId}
                      </p>
                    </div>
                    <Barcode />
                  </div>

                  <div className="flex items-end justify-between gap-3 border-t border-dashed border-neutral-200 pt-4">
                    <div>
                      <p className="text-[11px] text-neutral-500">
                        {formatTanggalWaktu(trx.createdAt)}
                      </p>
                      <p className="font-display text-2xl font-extrabold tabular-nums text-brand-700">
                        {formatRupiah(trx.jumlah)}
                      </p>
                    </div>
                    <Link
                      href={`/transaksi/${encodeURIComponent(trx.refId)}`}
                      className="inline-flex h-9 shrink-0 items-center justify-center rounded-full bg-brand-50 px-4 text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-100"
                    >
                      Lihat status
                    </Link>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
