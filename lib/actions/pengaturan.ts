"use server";

import { revalidatePath } from "next/cache";
import { wajibAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { pengaturanInputSchema } from "@/lib/validation/admin";

export type HasilSimpanPengaturan =
  | { ok: true; pesan: string; updatedAt: string }
  | { ok: false; pesan: string; konflik?: boolean };

const KUNCI = [
  "ambang_batas",
  "harga_paket",
  "harga_eceran",
  "premium_berlaku_sampai",
];

export async function simpanPengaturan(
  input: unknown,
): Promise<HasilSimpanPengaturan> {
  await wajibAdmin();
  const parsed = pengaturanInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      pesan: parsed.error.issues[0]?.message ?? "Data pengaturan tidak valid.",
    };
  }
  const data = parsed.data;
  const supabase = await createClient();

  const { data: barisAda, error: bacaError } = await supabase
    .from("pengaturan")
    .select("kunci, updated_at")
    .in("kunci", KUNCI);
  if (bacaError) {
    return { ok: false, pesan: "Gagal membaca pengaturan saat ini." };
  }

  const terbaru = (barisAda ?? []).reduce(
    (maks, item) => (item.updated_at > maks ? item.updated_at : maks),
    "",
  );
  if (terbaru && terbaru !== data.updatedAt) {
    return {
      ok: false,
      konflik: true,
      pesan:
        "Pengaturan sudah diubah admin lain. Muat ulang halaman lalu simpan lagi.",
    };
  }

  const waktu = new Date().toISOString();
  const berlakuSampai = new Date(
    `${data.premiumBerlakuSampai}T23:59:59+07:00`,
  ).toISOString();

  const { error } = await supabase.from("pengaturan").upsert(
    [
      {
        kunci: "ambang_batas",
        nilai: {
          twk: data.ambangTwk,
          tiu: data.ambangTiu,
          tkp: data.ambangTkp,
        },
        updated_at: waktu,
      },
      {
        kunci: "harga_paket",
        nilai: data.hargaPaket,
        updated_at: waktu,
      },
      {
        kunci: "harga_eceran",
        nilai: data.hargaEceran,
        updated_at: waktu,
      },
      {
        kunci: "premium_berlaku_sampai",
        nilai: berlakuSampai,
        updated_at: waktu,
      },
    ],
    { onConflict: "kunci" },
  );

  if (error) {
    return { ok: false, pesan: "Gagal menyimpan pengaturan. Coba lagi." };
  }

  revalidatePath("/admin/pengaturan");
  revalidatePath("/admin");
  revalidatePath("/dashboard");
  revalidatePath("/riwayat");
  return { ok: true, pesan: "Pengaturan berhasil disimpan.", updatedAt: waktu };
}
