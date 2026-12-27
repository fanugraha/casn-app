import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { TransaksiContoh } from "@/lib/data-contoh";
import { formatRupiah, formatTanggalWaktu } from "@/lib/format";
import { AdminPageHeader, StatCard } from "@/components/admin/AdminUi";
import { StatusTransaksiBadge } from "@/components/admin/StatusTransaksiBadge";
import { TautanTombol } from "@/components/ui-ext/TautanTombol";

export const instant = false;

export const metadata: Metadata = {
  title: "Ringkasan Admin",
};

const AKSI_CEPAT = [
  {
    href: "/admin/soal/baru",
    judul: "Tambah soal",
    deskripsi: "Buat soal TWK, TIU, atau TKP satu per satu.",
  },
  {
    href: "/admin/soal/import",
    judul: "Import soal",
    deskripsi: "Unggah CSV dan tinjau hasil validasi.",
  },
  {
    href: "/admin/tryout",
    judul: "Susun tryout",
    deskripsi: "Atur paket soal dan komposisi 110 soal.",
  },
  {
    href: "/admin/transaksi",
    judul: "Cek transaksi",
    deskripsi: "Pantau pembayaran Lynk dan terapkan manual.",
  },
];

export default async function AdminPage() {
  await connection();
  const supabase = await createClient();
  const sekarang = new Date();
  const sekarangIso = sekarang.toISOString();
  const awalBulan = new Date(
    Date.UTC(sekarang.getUTCFullYear(), sekarang.getUTCMonth(), 1),
  ).toISOString();

  const [
    totalSoalRes,
    soalSiapRes,
    tryoutRes,
    pesertaRes,
    premiumRes,
    perluCekRes,
    trxBulanRes,
    trxBaruRes,
  ] = await Promise.all([
    supabase.from("soal").select("id", { count: "exact", head: true }),
    supabase
      .from("soal")
      .select("id", { count: "exact", head: true })
      .eq("status", "siap"),
    supabase.from("tryout").select("id", { count: "exact", head: true }),
    supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("role", "peserta"),
    supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("role", "peserta")
      .gt("premium_sampai", sekarangIso),
    supabase
      .from("transaksi")
      .select("id", { count: "exact", head: true })
      .eq("status", "perlu_cek"),
    supabase
      .from("transaksi")
      .select("jumlah")
      .eq("status", "diterapkan")
      .gte("created_at", awalBulan),
    supabase
      .from("transaksi")
      .select("id, ref_id, message_id, email, jumlah, status, created_at, diterapkan_at")
      .order("created_at", { ascending: false })
      .limit(4),
  ]);

  const semuaQuery = [
    totalSoalRes,
    soalSiapRes,
    tryoutRes,
    pesertaRes,
    premiumRes,
    perluCekRes,
    trxBulanRes,
    trxBaruRes,
  ];
  if (semuaQuery.some((hasil) => hasil.error)) {
    throw new Error("Gagal memuat ringkasan admin.");
  }

  const transaksiBulan = trxBulanRes.data ?? [];
  const pendapatanBulanIni = transaksiBulan.reduce(
    (total, trx) => total + (trx.jumlah ?? 0),
    0,
  );
  const transaksiTerbaru: TransaksiContoh[] = (trxBaruRes.data ?? []).map(
    (trx) => ({
      id: trx.id,
      refId: trx.ref_id,
      messageId: trx.message_id ?? "",
      email: trx.email ?? "",
      jumlah: trx.jumlah ?? 0,
      status: trx.status as TransaksiContoh["status"],
      createdAt: trx.created_at,
      diterapkanAt: trx.diterapkan_at,
    }),
  );
  const ringkasan = {
    totalSoal: totalSoalRes.count ?? 0,
    soalAktif: soalSiapRes.count ?? 0,
    totalTryout: tryoutRes.count ?? 0,
    peserta: pesertaRes.count ?? 0,
    pesertaPremium: premiumRes.count ?? 0,
    transaksiPerluCek: perluCekRes.count ?? 0,
    transaksiBulanIni: transaksiBulan.length,
    pendapatanBulanIni,
  };

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        judul="Ringkasan"
        deskripsi="Pantau aktivitas tryout, peserta, dan pembayaran dari satu tempat."
        aksi={
          <TautanTombol href="/admin/soal/baru" size="sm">
            Tambah soal
          </TautanTombol>
        }
      />

      {ringkasan.transaksiPerluCek > 0 ? (
        <div
          role="status"
          className="flex flex-col gap-2 rounded-card border border-warning-200 bg-warning-50 p-4 text-sm text-warning-700 sm:flex-row sm:items-center sm:justify-between"
        >
          <p>
            Ada <strong>{ringkasan.transaksiPerluCek} transaksi</strong> yang
            perlu dicek manual (nominal kurang atau email kosong).
          </p>
          <TautanTombol
            href="/admin/transaksi?status=perlu_cek"
            variant="secondary"
            size="sm"
          >
            Lihat transaksi
          </TautanTombol>
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Bank soal siap"
          nilai={ringkasan.soalAktif}
          keterangan={`Dari total ${ringkasan.totalSoal} soal · ${ringkasan.totalTryout} tryout`}
          tone="brand"
        />
        <StatCard
          label="Peserta terdaftar"
          nilai={ringkasan.peserta}
          keterangan={`${ringkasan.pesertaPremium} peserta premium`}
        />
        <StatCard
          label="Transaksi bulan ini"
          nilai={ringkasan.transaksiBulanIni}
          keterangan="Pembayaran Lynk diterapkan"
          tone="success"
        />
        <StatCard
          label="Pendapatan bulan ini"
          nilai={formatRupiah(ringkasan.pendapatanBulanIni)}
          keterangan="Dari transaksi diterapkan"
          tone="brand"
        />
      </div>

      <section className="flex flex-col gap-3">
        <h2 className="text-base font-semibold text-foreground">
          Aksi cepat
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {AKSI_CEPAT.map((aksi) => (
            <Link
              key={aksi.href}
              href={aksi.href}
              className="group flex flex-col gap-1.5 rounded-card border border-neutral-100 bg-background p-4 shadow-sm transition-colors hover:border-brand-200 hover:bg-brand-50/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
            >
              <span className="text-sm font-semibold text-foreground group-hover:text-brand-700">
                {aksi.judul}
              </span>
              <span className="text-xs leading-relaxed text-neutral-500">
                {aksi.deskripsi}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-foreground">
            Transaksi terbaru
          </h2>
          <Link
            href="/admin/transaksi"
            className="inline-flex min-h-10 items-center text-sm font-medium text-brand-600 hover:text-brand-700"
          >
            Lihat semua
          </Link>
        </div>
        {transaksiTerbaru.length === 0 ? (
          <p className="rounded-card border border-neutral-100 bg-background p-5 text-sm text-neutral-500 shadow-sm">
            Belum ada transaksi masuk.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-card border border-neutral-100 bg-background shadow-sm">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-neutral-100 text-xs text-neutral-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Email</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Nominal</th>
                  <th className="px-4 py-3 font-medium">Ref ID</th>
                  <th className="px-4 py-3 font-medium">Waktu</th>
                </tr>
              </thead>
              <tbody>
                {transaksiTerbaru.map((trx) => (
                  <tr
                    key={trx.id}
                    className="border-b border-neutral-100 last:border-0"
                  >
                    <td className="px-4 py-3 text-foreground">
                      {trx.email || "-"}
                    </td>
                    <td className="px-4 py-3">
                      <StatusTransaksiBadge status={trx.status} />
                    </td>
                    <td className="px-4 py-3 tabular-nums text-foreground">
                      {formatRupiah(trx.jumlah)}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-neutral-500">
                      {trx.refId}
                    </td>
                    <td className="px-4 py-3 text-xs text-neutral-500">
                      {formatTanggalWaktu(trx.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
