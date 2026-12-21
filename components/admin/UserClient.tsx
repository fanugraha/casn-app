"use client";

import { useMemo, useState } from "react";
import {
  DAFTAR_USER_CONTOH,
  type UserAdminContoh,
} from "@/lib/data-contoh";
import { formatTanggal } from "@/lib/format";
import { Badge } from "@/components/ui-ext/Badge";
import { Button } from "@/components/ui-ext/Button";
import { Modal } from "@/components/ui-ext/Modal";
import { EmptyState } from "@/components/admin/AdminUi";

type Filter = "semua" | "premium" | "gratis" | "admin";

const FILTER: { nilai: Filter; label: string }[] = [
  { nilai: "semua", label: "Semua" },
  { nilai: "premium", label: "Premium" },
  { nilai: "gratis", label: "Gratis" },
  { nilai: "admin", label: "Admin" },
];

function apakahPremiumUser(user: UserAdminContoh) {
  if (!user.premiumSampai) return false;
  const sampai = new Date(user.premiumSampai).getTime();
  return Number.isFinite(sampai) && sampai > Date.now();
}

export function UserClient({
  daftar = DAFTAR_USER_CONTOH,
}: {
  daftar?: UserAdminContoh[];
}) {
  const [cari, setCari] = useState("");
  const [filter, setFilter] = useState<Filter>("semua");
  const [detail, setDetail] = useState<UserAdminContoh | null>(null);

  const tersaring = useMemo(() => {
    const kataKunci = cari.trim().toLowerCase();
    return daftar.filter((user) => {
      if (filter === "premium" && !apakahPremiumUser(user)) return false;
      if (filter === "gratis" && (apakahPremiumUser(user) || user.role === "admin"))
        return false;
      if (filter === "admin" && user.role !== "admin") return false;
      if (
        kataKunci &&
        !`${user.nama} ${user.email}`.toLowerCase().includes(kataKunci)
      ) {
        return false;
      }
      return true;
    });
  }, [cari, daftar, filter]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 rounded-card border border-neutral-100 bg-background p-4 shadow-sm lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-1 flex-col gap-1.5">
          <label
            htmlFor="cari-user"
            className="text-sm font-medium text-foreground"
          >
            Cari user
          </label>
          <input
            id="cari-user"
            type="search"
            value={cari}
            onChange={(event) => setCari(event.target.value)}
            placeholder="Cari nama atau email…"
            className="h-11 rounded-control border border-neutral-200 bg-background px-3 text-sm text-foreground outline-none placeholder:text-neutral-500 focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {FILTER.map((item) => (
            <button
              key={item.nilai}
              type="button"
              aria-pressed={filter === item.nilai}
              onClick={() => setFilter(item.nilai)}
              className={`inline-flex h-9 items-center rounded-full border px-3.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 ${
                filter === item.nilai
                  ? "border-brand-600 bg-brand-600 text-white"
                  : "border-neutral-200 bg-background text-neutral-500 hover:border-brand-200 hover:text-foreground"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <p aria-live="polite" className="text-xs text-neutral-500">
        Menampilkan {tersaring.length} dari {daftar.length} user
      </p>

      {tersaring.length === 0 ? (
        <EmptyState
          judul="Tidak ada user"
          deskripsi="Belum ada user yang cocok dengan pencarian atau filter ini."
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
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="border-b border-neutral-100 text-xs text-neutral-500">
              <tr>
                <th className="px-4 py-3 font-medium">Nama</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">Premium sampai</th>
                <th className="px-4 py-3 font-medium">Sesi</th>
                <th className="px-4 py-3 font-medium">Daftar</th>
                <th className="px-4 py-3 text-right font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {tersaring.map((user) => (
                <tr
                  key={user.id}
                  className="border-b border-neutral-100 last:border-0"
                >
                  <td className="px-4 py-3 font-medium text-foreground">
                    {user.nama}
                  </td>
                  <td className="px-4 py-3 text-neutral-500">{user.email}</td>
                  <td className="px-4 py-3">
                    <Badge tone={user.role === "admin" ? "brand" : "neutral"}>
                      {user.role === "admin" ? "Admin" : "Peserta"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    {apakahPremiumUser(user) ? (
                      <Badge tone="success">
                        {formatTanggal(user.premiumSampai ?? "")}
                      </Badge>
                    ) : (
                      <span className="text-xs text-neutral-500">-</span>
                    )}
                  </td>
                  <td className="px-4 py-3 tabular-nums text-neutral-500">
                    {user.jumlahSesi}
                  </td>
                  <td className="px-4 py-3 text-xs text-neutral-500">
                    {formatTanggal(user.createdAt)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => setDetail(user)}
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
        onClose={() => setDetail(null)}
        title="Detail user"
      >
        {detail ? (
          <div className="flex flex-col gap-4">
            <dl className="grid grid-cols-[110px_minmax(0,1fr)] gap-x-3 gap-y-2 text-sm">
              <dt className="text-neutral-500">Nama</dt>
              <dd className="text-foreground">{detail.nama}</dd>
              <dt className="text-neutral-500">Email</dt>
              <dd className="break-all text-foreground">{detail.email}</dd>
              <dt className="text-neutral-500">Role</dt>
              <dd>
                <Badge tone={detail.role === "admin" ? "brand" : "neutral"}>
                  {detail.role === "admin" ? "Admin" : "Peserta"}
                </Badge>
              </dd>
              <dt className="text-neutral-500">Premium</dt>
              <dd>
                {apakahPremiumUser(detail) ? (
                  <Badge tone="success">
                    Aktif sampai {formatTanggal(detail.premiumSampai ?? "")}
                  </Badge>
                ) : (
                  <Badge tone="neutral">Gratis</Badge>
                )}
              </dd>
              <dt className="text-neutral-500">Sesi tryout</dt>
              <dd className="tabular-nums text-foreground">
                {detail.jumlahSesi}
              </dd>
              <dt className="text-neutral-500">Terdaftar</dt>
              <dd className="text-foreground">
                {formatTanggal(detail.createdAt)}
              </dd>
            </dl>
            <p className="rounded-control border border-neutral-100 bg-brand-50/30 px-3 py-2 text-xs text-neutral-500">
              Aksi ubah role dan premium dicatat di log admin saat integrasi
              database.
            </p>
            <div className="flex justify-end">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setDetail(null)}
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
