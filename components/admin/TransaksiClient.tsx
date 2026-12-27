"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { terapkanTransaksiManual } from "@/lib/actions/transaksi";
import type { TransaksiContoh } from "@/lib/data-contoh";
import { formatRupiah, formatTanggalWaktu } from "@/lib/format";
import { Badge } from "@/components/ui-ext/Badge";
import { Button } from "@/components/ui-ext/Button";
import { Modal } from "@/components/ui-ext/Modal";
import { Toast } from "@/components/ui-ext/Toast";
import { EmptyState } from "@/components/admin/AdminUi";
import { StatusTransaksiBadge } from "@/components/admin/StatusTransaksiBadge";

type Filter = "semua" | TransaksiContoh["status"];

const FILTER: { nilai: Filter; label: string }[] = [
  { nilai: "semua", label: "Semua" },
  { nilai: "diterapkan", label: "Diterapkan" },
  { nilai: "pending_user", label: "Menunggu daftar" },
  { nilai: "perlu_cek", label: "Perlu cek" },
];

type BarisTransaksi = {
  id: string;
  ref_id: string;
  message_id: string | null;
  email: string | null;
  jumlah: number | null;
  status: string;
  jenis: string;
  tryout_id: string | null;
  created_at: string;
  diterapkan_at: string | null;
};

const LABEL_JENIS: Record<string, string> = {
  paket_lengkap: "Paket Lengkap",
  eceran: "1 Paket Soal",
  tidak_diketahui: "Belum jelas",
};

function labelJenis(jenis: string | undefined): string {
  if (!jenis) return "Paket Lengkap";
  return LABEL_JENIS[jenis] ?? jenis;
}

function keTransaksi(
  baris: BarisTransaksi,
  judulTryout: Map<string, string>,
): TransaksiContoh {
  return {
    id: baris.id,
    refId: baris.ref_id,
    messageId: baris.message_id ?? "",
    email: baris.email ?? "",
    jumlah: baris.jumlah ?? 0,
    status: baris.status as TransaksiContoh["status"],
    jenis: baris.jenis as TransaksiContoh["jenis"],
    tryoutId: baris.tryout_id,
    tryoutJudul: baris.tryout_id
      ? (judulTryout.get(baris.tryout_id) ?? null)
      : null,
    createdAt: baris.created_at,
    diterapkanAt: baris.diterapkan_at,
  };
}

export function TransaksiClient({
  daftar,
  filterAwal = "semua",
}: {
  daftar: TransaksiContoh[];
  filterAwal?: Filter;
}) {
  const [items, setItems] = useState<TransaksiContoh[]>(daftar);
  const [filter, setFilter] = useState<Filter>(filterAwal);
  const [cari, setCari] = useState("");
  const [detail, setDetail] = useState<TransaksiContoh | null>(null);
  const [memproses, setMemproses] = useState(false);
  const [toast, setToast] = useState<{ pesan: string; tone: "success" | "danger" } | null>(null);
  const [realtimeAktif, setRealtimeAktif] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const tampilToast = useCallback(
    (pesan: string, tone: "success" | "danger" = "success") => {
      if (timerRef.current) clearTimeout(timerRef.current);
      setToast({ pesan, tone });
      timerRef.current = setTimeout(() => setToast(null), 3500);
    },
    [],
  );

  const muatUlang = useCallback(async () => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("transaksi")
      .select(
        "id, ref_id, message_id, email, jumlah, status, jenis, tryout_id, created_at, diterapkan_at",
      )
      .order("created_at", { ascending: false });
    if (error) return;

    const baris = data ?? [];
    const idTryout = Array.from(
      new Set(
        baris
          .map((item) => item.tryout_id)
          .filter((id): id is string => Boolean(id)),
      ),
    );
    const judulTryout = new Map<string, string>();
    if (idTryout.length > 0) {
      const { data: tryoutRows } = await supabase
        .from("tryout")
        .select("id, judul")
        .in("id", idTryout);
      for (const item of tryoutRows ?? []) judulTryout.set(item.id, item.judul);
    }

    setItems(baris.map((item) => keTransaksi(item, judulTryout)));
  }, []);

  useEffect(() => {
    const supabase = createClient();
    let aktif = true;
    const channel = supabase
      .channel("transaksi-admin")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "transaksi" },
        () => {
          void muatUlang();
        },
      )
      .subscribe((status) => {
        if (aktif) setRealtimeAktif(status === "SUBSCRIBED");
      });
    const interval = window.setInterval(() => {
      void muatUlang();
    }, 15000);

    return () => {
      aktif = false;
      window.clearInterval(interval);
      if (timerRef.current) clearTimeout(timerRef.current);
      void supabase.removeChannel(channel);
    };
  }, [muatUlang]);

  const tersaring = useMemo(() => {
    const kataKunci = cari.trim().toLowerCase();
    return items.filter((trx) => {
      if (filter !== "semua" && trx.status !== filter) return false;
      if (
        kataKunci &&
        !`${trx.email} ${trx.refId} ${trx.messageId} ${labelJenis(trx.jenis)} ${trx.tryoutJudul ?? ""}`
          .toLowerCase()
          .includes(kataKunci)
      ) {
        return false;
      }
      return true;
    });
  }, [cari, filter, items]);

  const hitung: Record<Filter, number> = {
    semua: items.length,
    diterapkan: items.filter((item) => item.status === "diterapkan").length,
    pending_user: items.filter((item) => item.status === "pending_user").length,
    perlu_cek: items.filter((item) => item.status === "perlu_cek").length,
  };

  async function terapkanManual(trx: TransaksiContoh) {
    if (memproses) return;
    setMemproses(true);
    try {
      const hasil = await terapkanTransaksiManual(trx.refId);
      setMemproses(false);
      if (!hasil.ok) {
        tampilToast(hasil.pesan, "danger");
        return;
      }
      const waktu = new Date().toISOString();
      setItems((sebelumnya) =>
        sebelumnya.map((item) =>
          item.id === trx.id
            ? { ...item, status: "diterapkan", diterapkanAt: item.diterapkanAt ?? waktu }
            : item,
        ),
      );
      setDetail((sebelumnya) =>
        sebelumnya && sebelumnya.id === trx.id
          ? { ...sebelumnya, status: "diterapkan", diterapkanAt: sebelumnya.diterapkanAt ?? waktu }
          : sebelumnya,
      );
      tampilToast(hasil.pesan);
      void muatUlang();
    } catch {
      setMemproses(false);
      tampilToast("Koneksi bermasalah saat menerapkan transaksi.", "danger");
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {toast ? <Toast pesan={toast.pesan} tone={toast.tone} /> : null}

      <div className="flex flex-col gap-3 rounded-card border border-neutral-100 bg-background p-4 shadow-sm lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-1 flex-col gap-1.5">
          <label
            htmlFor="cari-transaksi"
            className="text-sm font-medium text-foreground"
          >
            Cari transaksi
          </label>
          <input
            id="cari-transaksi"
            type="search"
            value={cari}
            onChange={(event) => setCari(event.target.value)}
            placeholder="Cari email, ref ID, message ID, atau tryout…"
            className="h-11 rounded-control border border-neutral-200 bg-background px-3 text-sm text-foreground outline-none placeholder:text-neutral-500 focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
          />
        </div>
        <p
          role="status"
          aria-live="polite"
          className="flex items-center gap-2 text-xs text-neutral-500"
        >
          <span
            aria-hidden
            className={`inline-block size-2 rounded-full ${
              realtimeAktif ? "animate-pulse bg-success-600" : "bg-warning-600"
            }`}
          />
          {realtimeAktif
            ? "Realtime aktif — transaksi baru muncul otomatis"
            : "Realtime terputus — memuat ulang tiap 15 detik"}
        </p>
      </div>

      <div
        role="group"
        aria-label="Saring transaksi"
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
                {hitung[item.nilai]}
              </span>
            </button>
          );
        })}
      </div>

      {tersaring.length === 0 ? (
        <EmptyState
          judul="Tidak ada transaksi"
          deskripsi="Belum ada transaksi yang cocok dengan filter atau pencarian ini."
          aksi={
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => {
                setCari("");
                setFilter("semua");
              }}
            >
              Reset filter
            </Button>
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-card border border-neutral-100 bg-background shadow-sm">
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead className="border-b border-neutral-100 text-xs text-neutral-500">
              <tr>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Produk</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Nominal</th>
                <th className="px-4 py-3 font-medium">Ref ID</th>
                <th className="px-4 py-3 font-medium">Waktu</th>
                <th className="px-4 py-3 text-right font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {tersaring.map((trx) => (
                <tr
                  key={trx.id}
                  className="border-b border-neutral-100 last:border-0"
                >
                  <td className="px-4 py-3 text-foreground">
                    {trx.email || "-"}
                  </td>
                  <td className="px-4 py-3 text-foreground">
                    <span className="whitespace-nowrap">{labelJenis(trx.jenis)}</span>
                    {trx.jenis === "eceran" && trx.tryoutJudul ? (
                      <span className="mt-0.5 block text-xs text-neutral-500">
                        {trx.tryoutJudul}
                      </span>
                    ) : null}
                  </td>
                  <td className="px-4 py-3">
                    <StatusTransaksiBadge status={trx.status} />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 tabular-nums text-foreground">
                    {formatRupiah(trx.jumlah)}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-neutral-500">
                    {trx.refId}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-neutral-500">
                    {formatTanggalWaktu(trx.createdAt)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => setDetail(trx)}
                      className="inline-flex h-9 items-center justify-center rounded-control bg-brand-50 px-3 text-sm font-medium text-brand-700 transition-colors hover:bg-brand-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
                    >
                      Detail
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={detail !== null}
        onClose={() => {
          if (!memproses) setDetail(null);
        }}
        title="Detail transaksi"
      >
        {detail ? (
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold text-foreground">
                {detail.refId}
              </p>
              <StatusTransaksiBadge status={detail.status} />
            </div>

            <dl className="grid grid-cols-[110px_minmax(0,1fr)] gap-x-3 gap-y-2 text-sm">
              <dt className="text-neutral-500">Produk</dt>
              <dd className="text-foreground">
                {labelJenis(detail.jenis)}
                {detail.jenis === "tidak_diketahui" ? (
                  <span className="block text-xs text-neutral-500">
                    Ditentukan dari nominal saat diterapkan manual.
                  </span>
                ) : null}
              </dd>
              {detail.jenis === "eceran" ? (
                <>
                  <dt className="text-neutral-500">Tryout</dt>
                  <dd className="text-foreground">
                    {detail.tryoutJudul ??
                      (detail.tryoutId
                        ? "Tryout tidak ditemukan"
                        : "Belum tercatat")}
                  </dd>
                </>
              ) : null}
              <dt className="text-neutral-500">Email</dt>
              <dd className="break-all text-foreground">{detail.email || "-"}</dd>
              <dt className="text-neutral-500">Message ID</dt>
              <dd className="break-all font-mono text-xs text-foreground">
                {detail.messageId || "-"}
              </dd>
              <dt className="text-neutral-500">Nominal</dt>
              <dd className="tabular-nums text-foreground">
                {formatRupiah(detail.jumlah)}
              </dd>
              <dt className="text-neutral-500">Masuk</dt>
              <dd className="text-foreground">
                {formatTanggalWaktu(detail.createdAt)}
              </dd>
              <dt className="text-neutral-500">Diterapkan</dt>
              <dd className="text-foreground">
                {detail.diterapkanAt
                  ? formatTanggalWaktu(detail.diterapkanAt)
                  : "-"}
              </dd>
            </dl>

            {detail.status === "pending_user" ? (
              <p className="rounded-control border border-brand-100 bg-brand-50/50 px-3 py-2 text-xs text-brand-700">
                Peserta dengan email ini belum terdaftar. Paket akan aktif
                otomatis begitu ia mendaftar dengan email yang sama.
              </p>
            ) : null}

            {detail.status === "perlu_cek" ? (
              <div className="flex flex-col gap-2 rounded-control border border-warning-200 bg-warning-50 px-3 py-2 text-xs text-warning-700">
                <p>
                  Nominal tidak sesuai, produk belum jelas, email kosong, atau
                  tryout eceran belum tercatat. Periksa bukti pembayaran sebelum
                  menerapkan manual.
                </p>
                <div>
                  <Button
                    type="button"
                    size="sm"
                    loading={memproses}
                    disabled={memproses}
                    onClick={() => void terapkanManual(detail)}
                  >
                    Terapkan manual
                  </Button>
                </div>
              </div>
            ) : null}

            {detail.status !== "perlu_cek" && memproses ? (
              <Badge tone="warning">Memproses…</Badge>
            ) : null}

            <div className="flex justify-end">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setDetail(null)}
                disabled={memproses}
              >
                Tutup
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
