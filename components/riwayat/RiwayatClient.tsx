"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { type SesiRiwayatContoh } from "@/lib/data-contoh";
import { formatTanggal } from "@/lib/format";
import type { AmbangBatas } from "@/lib/validation/cat";
import { Badge } from "@/components/ui-ext/Badge";
import { Card } from "@/components/ui-ext/Card";

type Filter = "semua" | "lulus" | "belum";

const kelasTautanUtama =
  "inline-flex h-11 items-center justify-center rounded-control bg-brand-600 px-4 text-sm font-medium text-white transition-colors hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600";
const kelasTautanSekunder =
  "inline-flex h-11 items-center justify-center gap-1.5 rounded-control bg-brand-50 px-4 text-sm font-medium text-brand-700 transition-colors hover:bg-brand-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600";
const kelasTautanTerkunci =
  "inline-flex h-11 items-center justify-center gap-1.5 rounded-control border border-warning-200 bg-warning-50 px-4 text-sm font-medium text-warning-700 transition-colors hover:bg-warning-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-warning-700";

function KunciIcon() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4 shrink-0"
    >
      <rect x="4.5" y="9" width="11" height="8" rx="2" />
      <path d="M7 9V6.5a3 3 0 0 1 6 0V9" />
    </svg>
  );
}

const FILTER: { nilai: Filter; label: string }[] = [
  { nilai: "semua", label: "Semua" },
  { nilai: "lulus", label: "Lulus" },
  { nilai: "belum", label: "Belum lulus" },
];

export function RiwayatClient({
  daftar,
  ambangBatas,
}: {
  daftar: SesiRiwayatContoh[];
  ambangBatas: AmbangBatas;
}) {
  const [filter, setFilter] = useState<Filter>("semua");

  const tersaring = useMemo(() => {
    if (filter === "lulus") return daftar.filter((item) => item.lulus);
    if (filter === "belum") return daftar.filter((item) => !item.lulus);
    return daftar;
  }, [daftar, filter]);

  return (
    <div className="flex flex-col gap-4">
      <div
        role="group"
        aria-label="Saring riwayat"
        className="flex flex-wrap gap-2"
      >
        {FILTER.map((item) => {
          const aktif = filter === item.nilai;
          return (
            <button
              key={item.nilai}
              type="button"
              aria-pressed={aktif}
              onClick={() => setFilter(item.nilai)}
              className={`inline-flex h-10 items-center rounded-full border px-3.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 ${
                aktif
                  ? "border-brand-600 bg-brand-600 text-white"
                  : "border-neutral-200 bg-background text-neutral-500 hover:border-brand-200 hover:text-foreground"
              }`}
            >
              {item.label}
              <span className="ml-1.5 text-xs tabular-nums opacity-80">
                {item.nilai === "semua"
                  ? daftar.length
                  : item.nilai === "lulus"
                    ? daftar.filter((d) => d.lulus).length
                    : daftar.filter((d) => !d.lulus).length}
              </span>
            </button>
          );
        })}
      </div>

      {tersaring.length === 0 ? (
        <Card className="flex flex-col items-center gap-2 text-center">
          <h2 className="text-base font-semibold text-foreground">
            {filter === "semua"
              ? "Belum ada riwayat"
              : filter === "lulus"
                ? "Belum ada tryout lulus"
                : "Belum ada tryout belum lulus"}
          </h2>
          <p className="max-w-sm text-sm text-neutral-500">
            {filter === "semua"
              ? "Kamu belum menyelesaikan tryout. Mulai tryout pertamamu dari dashboard."
              : "Belum ada tryout selesai dengan status ini."}
          </p>
          <Link href="/dashboard" className={`${kelasTautanUtama} mt-1`}>
            Ke dashboard
          </Link>
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {tersaring.map((sesi) => (
            <Card key={sesi.id} className="flex flex-col gap-4">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-semibold text-foreground">
                      {sesi.judul}
                    </h2>
                    <Badge tone={sesi.lulus ? "success" : "danger"}>
                      {sesi.lulus ? "Lulus" : "Belum lulus"}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-neutral-500">
                    Selesai {formatTanggal(sesi.selesaiAt)}
                  </p>
                </div>
                <div className="text-left sm:text-right">
                  <p className="text-xs text-neutral-500">Skor total</p>
                  <p className="text-2xl font-semibold tabular-nums text-brand-700">
                    {sesi.skorTotal}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { label: "TWK", skor: sesi.skorTwk, ambang: ambangBatas.twk },
                    { label: "TIU", skor: sesi.skorTiu, ambang: ambangBatas.tiu },
                    { label: "TKP", skor: sesi.skorTkp, ambang: ambangBatas.tkp },
                  ] as const
                ).map((k) => {
                  const memenuhi = k.skor >= k.ambang;
                  const persen =
                    k.ambang > 0
                      ? Math.min(100, Math.round((k.skor / k.ambang) * 100))
                      : 0;
                  return (
                    <div
                      key={k.label}
                      className="rounded-control border border-neutral-100 bg-brand-50/30 px-3 py-2"
                    >
                      <p className="text-xs font-medium text-neutral-500">
                        {k.label}
                      </p>
                      <p className="mt-0.5 flex items-baseline gap-1.5">
                        <span
                          className={`text-lg font-semibold tabular-nums ${
                            memenuhi ? "text-foreground" : "text-danger-700"
                          }`}
                        >
                          {k.skor}
                        </span>
                        <span className="text-[11px] text-neutral-500">
                          / {k.ambang}
                        </span>
                      </p>
                      <div
                        aria-hidden
                        className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-neutral-100"
                      >
                        <div
                          className={`h-full rounded-full ${
                            memenuhi ? "bg-success-600" : "bg-danger-600"
                          }`}
                          style={{ width: `${persen}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap gap-2">
                <Link href={`/hasil/${sesi.id}`} className={kelasTautanUtama}>
                  Lihat hasil
                </Link>
                {sesi.bolehPembahasan ? (
                  <Link
                    href={`/pembahasan/${sesi.id}`}
                    className={kelasTautanSekunder}
                  >
                    Buka pembahasan
                  </Link>
                ) : (
                  <Link
                    href={`/pembahasan/${sesi.id}`}
                    className={kelasTautanTerkunci}
                    aria-label="Pembahasan terkunci, pelajari cara membuka akses"
                  >
                    <KunciIcon />
                    Pembahasan terkunci
                  </Link>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
