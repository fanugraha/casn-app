import type { Metadata } from "next";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { TransaksiContoh } from "@/lib/data-contoh";
import { AdminPageHeader } from "@/components/admin/AdminUi";
import { TransaksiClient } from "@/components/admin/TransaksiClient";

export const instant = false;

export const metadata: Metadata = {
  title: "Transaksi",
};

type Filter = "semua" | "diterapkan" | "pending_user" | "perlu_cek";

function filterValid(nilai: string | undefined): Filter {
  if (
    nilai === "diterapkan" ||
    nilai === "pending_user" ||
    nilai === "perlu_cek"
  ) {
    return nilai;
  }
  return "semua";
}

type Props = {
  searchParams: Promise<{ status?: string }>;
};

export default async function AdminTransaksiPage({ searchParams }: Props) {
  await connection();
  const params = await searchParams;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("transaksi")
    .select(
      "id, ref_id, message_id, email, jumlah, status, jenis, tryout_id, created_at, diterapkan_at",
    )
    .order("created_at", { ascending: false });

  if (error) throw new Error("Gagal memuat daftar transaksi.");

  const idTryout = Array.from(
    new Set(
      (data ?? [])
        .map((trx) => trx.tryout_id)
        .filter((id): id is string => Boolean(id)),
    ),
  );
  const { data: tryoutRows, error: tryoutError } = idTryout.length
    ? await supabase.from("tryout").select("id, judul").in("id", idTryout)
    : { data: [], error: null };
  if (tryoutError) throw new Error("Gagal memuat tryout transaksi.");
  const judulTryout = new Map((tryoutRows ?? []).map((item) => [item.id, item.judul]));

  const daftar: TransaksiContoh[] = (data ?? []).map((trx) => ({
    id: trx.id,
    refId: trx.ref_id,
    messageId: trx.message_id ?? "",
    email: trx.email ?? "",
    jumlah: trx.jumlah ?? 0,
    status: trx.status as TransaksiContoh["status"],
    jenis: trx.jenis as TransaksiContoh["jenis"],
    tryoutId: trx.tryout_id,
    tryoutJudul: trx.tryout_id ? (judulTryout.get(trx.tryout_id) ?? null) : null,
    createdAt: trx.created_at,
    diterapkanAt: trx.diterapkan_at,
  }));

  return (
    <div className="flex flex-col gap-5">
      <AdminPageHeader
        judul="Transaksi"
        deskripsi="Pantau pembayaran Lynk.id secara realtime. Transaksi perlu cek bisa diterapkan manual setelah diverifikasi."
      />
      <TransaksiClient
        key={filterValid(params.status)}
        daftar={daftar}
        filterAwal={filterValid(params.status)}
      />
    </div>
  );
}
