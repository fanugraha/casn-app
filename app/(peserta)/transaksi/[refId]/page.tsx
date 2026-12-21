import type { Metadata } from "next";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { wajibLogin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { TransaksiContoh } from "@/lib/data-contoh";
import { StatusTransaksiClient } from "@/components/transaksi/StatusTransaksiClient";

export const instant = false;

export const metadata: Metadata = {
  title: "Status Transaksi",
};

type Props = {
  params: Promise<{ refId: string }>;
};

export default async function StatusTransaksiPage({ params }: Props) {
  const { refId: mentah } = await params;
  const refId = decodeURIComponent(mentah).trim();
  if (!refId || refId.length > 200) notFound();

  await connection();
  const profil = await wajibLogin();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("transaksi")
    .select(
      "id, ref_id, message_id, email, jumlah, status, jenis, tryout_id, created_at, diterapkan_at, user_id",
    )
    .eq("ref_id", refId)
    .maybeSingle();

  if (error) throw new Error("Gagal memuat status transaksi.");
  if (!data) notFound();

  const milikSendiri =
    data.user_id === profil.id || data.email === profil.email;
  if (!milikSendiri) notFound();

  const { data: tryout, error: tryoutError } = data.tryout_id
    ? await supabase
        .from("tryout")
        .select("judul")
        .eq("id", data.tryout_id)
        .maybeSingle()
    : { data: null, error: null };
  if (tryoutError) throw new Error("Gagal memuat tryout transaksi.");

  const awal: TransaksiContoh = {
    id: data.id,
    refId: data.ref_id,
    messageId: data.message_id ?? "",
    email: data.email ?? "",
    jumlah: data.jumlah ?? 0,
    status: data.status as TransaksiContoh["status"],
    jenis: data.jenis as TransaksiContoh["jenis"],
    tryoutId: data.tryout_id,
    tryoutJudul: tryout?.judul ?? null,
    createdAt: data.created_at,
    diterapkanAt: data.diterapkan_at,
  };

  return <StatusTransaksiClient awal={awal} />;
}
