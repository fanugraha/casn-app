import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { wajibLogin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { TransaksiContoh } from "@/lib/data-contoh";
import { RiwayatTransaksiClient } from "@/components/transaksi/RiwayatTransaksiClient";
import { RiwayatTransaksiSkeleton } from "@/components/transaksi/RiwayatTransaksiSkeleton";

export const instant = false;

export const metadata: Metadata = {
  title: "Riwayat Transaksi",
};

export default async function RiwayatTransaksiPage() {
  const profil = await wajibLogin();
  return (
    <Suspense fallback={<RiwayatTransaksiSkeleton />}>
      <IsiTransaksi email={profil.email} />
    </Suspense>
  );
}

async function IsiTransaksi({ email }: { email: string }) {
  await connection();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("transaksi")
    .select(
      "id, ref_id, message_id, email, jumlah, status, jenis, tryout_id, created_at, diterapkan_at",
    )
    .eq("email", email)
    .order("created_at", { ascending: false });

  if (error) throw new Error("Gagal memuat riwayat transaksi.");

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

  return <RiwayatTransaksiClient daftar={daftar} />;
}

