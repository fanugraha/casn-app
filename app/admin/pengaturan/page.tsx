import type { Metadata } from "next";
import { connection } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { ambangBatasSchema } from "@/lib/validation/cat";
import {
  hargaEceranSchema,
  hargaPaketSchema,
} from "@/lib/validation/pembayaran";
import { AdminPageHeader } from "@/components/admin/AdminUi";
import { FormPengaturan } from "@/components/admin/FormPengaturan";

export const instant = false;

export const metadata: Metadata = {
  title: "Pengaturan",
};

const KUNCI = [
  "ambang_batas",
  "harga_paket",
  "harga_eceran",
  "premium_berlaku_sampai",
];

export default async function AdminPengaturanPage() {
  await connection();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("pengaturan")
    .select("kunci, nilai, updated_at")
    .in("kunci", KUNCI);

  if (error) throw new Error("Gagal memuat pengaturan.");

  const peta = new Map((data ?? []).map((item) => [item.kunci, item.nilai]));
  const ambang = ambangBatasSchema.safeParse(peta.get("ambang_batas"));
  const hargaPaket = hargaPaketSchema.safeParse(peta.get("harga_paket"));
  const hargaEceran = hargaEceranSchema.safeParse(peta.get("harga_eceran"));
  const berlaku = z.string().safeParse(peta.get("premium_berlaku_sampai"));

  if (
    !ambang.success ||
    !hargaPaket.success ||
    !hargaEceran.success ||
    !berlaku.success
  ) {
    throw new Error("Data pengaturan belum lengkap.");
  }

  const updatedAt = (data ?? []).reduce(
    (maks, item) => (item.updated_at > maks ? item.updated_at : maks),
    "",
  );

  return (
    <div className="flex flex-col gap-5">
      <AdminPageHeader
        judul="Pengaturan"
        deskripsi="Atur ambang batas SKD dan paket berbayar. Perubahan berlaku untuk seluruh tampilan peserta."
      />
      <FormPengaturan
        awal={{
          ambangTwk: ambang.data.twk,
          ambangTiu: ambang.data.tiu,
          ambangTkp: ambang.data.tkp,
          hargaPaket: hargaPaket.data,
          hargaEceran: hargaEceran.data,
          premiumBerlakuSampai: berlaku.data,
          updatedAt,
        }}
      />
    </div>
  );
}
