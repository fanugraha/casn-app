"use server";

import { revalidatePath } from "next/cache";
import { wajibAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import {
  tryoutBaruSchema,
  tryoutSusunanSchema,
} from "@/lib/validation/admin";

export type HasilBuatTryout =
  | { ok: true; pesan: string; id: string }
  | { ok: false; pesan: string };

export type HasilSimpanSusunan =
  | { ok: true; pesan: string }
  | { ok: false; pesan: string; konflik?: boolean };

export async function buatTryout(input: unknown): Promise<HasilBuatTryout> {
  await wajibAdmin();
  const parsed = tryoutBaruSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      pesan: parsed.error.issues[0]?.message ?? "Data tryout tidak valid.",
    };
  }
  const data = parsed.data;
  const supabase = await createClient();

  const { data: terakhir, error: urutanError } = await supabase
    .from("tryout")
    .select("urutan")
    .order("urutan", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (urutanError) {
    return { ok: false, pesan: "Gagal menyiapkan urutan tryout." };
  }

  const { data: baru, error } = await supabase
    .from("tryout")
    .insert({
      judul: data.judul,
      deskripsi: data.deskripsi || null,
      durasi_menit: data.durasiMenit,
      gratis: data.gratis,
      aktif: false,
      urutan: (terakhir?.urutan ?? 0) + 1,
    })
    .select("id")
    .single();

  if (error || !baru) {
    return { ok: false, pesan: "Gagal membuat tryout. Coba lagi." };
  }

  revalidatePath("/admin/tryout");
  return {
    ok: true,
    id: baru.id,
    pesan: "Tryout dibuat sebagai draf. Lanjutkan menyusun 110 soal.",
  };
}

const PESAN_RPC: Record<string, string> = {
  HARUS_ADMIN: "Akses admin diperlukan.",
  TRYOUT_TIDAK_ADA: "Tryout tidak ditemukan.",
  KONFLIK_DATA:
    "Tryout sudah diubah admin lain. Muat ulang halaman lalu simpan lagi.",
  SOAL_DUPLIKAT: "Ada soal yang sama lebih dari sekali.",
  SOAL_TIDAK_SIAP: "Semua soal harus berstatus Siap.",
  SOAL_DIPAKAI_PAKET_LAIN:
    "Ada soal yang sudah dipakai paket lain. Tiap paket harus berbeda.",
  KOMPOSISI_MELEBIHI_TARGET: "Komposisi melebihi target (TWK 30, TIU 35, TKP 45).",
  KOMPOSISI_BELUM_LENGKAP:
    "Tryout belum bisa diaktifkan: harus 110 soal (TWK 30, TIU 35, TKP 45).",
};

export async function simpanSusunanTryout(
  input: unknown,
): Promise<HasilSimpanSusunan> {
  await wajibAdmin();
  const parsed = tryoutSusunanSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      pesan: parsed.error.issues[0]?.message ?? "Data susunan tidak valid.",
    };
  }
  const data = parsed.data;
  const supabase = await createClient();

  let dataRpc: string | null = null;
  let error: unknown = null;
  try {
    const hasil = await supabase.rpc("admin_simpan_susunan_tryout", {
      p_tryout_id: data.tryoutId,
      p_soal_ids: data.soalIds,
      p_aktif: data.aktif,
      p_updated_at: data.updatedAt,
    });
    dataRpc = hasil.data;
    error = hasil.error;
  } catch (err) {
    error = err;
  }

  if (error) {
    const mentah =
      typeof error === "object" && error !== null && "message" in error
        ? String((error as { message?: unknown }).message ?? "").toUpperCase()
        : "";
    for (const [kode, pesan] of Object.entries(PESAN_RPC)) {
      if (mentah.includes(kode)) {
        return {
          ok: false,
          pesan,
          konflik: kode === "KONFLIK_DATA",
        };
      }
    }
    return { ok: false, pesan: "Gagal menyimpan susunan tryout." };
  }

  if (dataRpc !== "ok") {
    return { ok: false, pesan: "Gagal menyimpan susunan tryout." };
  }

  revalidatePath("/admin/tryout");
  revalidatePath(`/admin/tryout/${data.tryoutId}`);
  revalidatePath("/dashboard");
  return { ok: true, pesan: "Susunan tryout berhasil disimpan." };
}
