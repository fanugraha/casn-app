"use server";

import { revalidatePath } from "next/cache";
import { wajibAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export type HasilTerapkanTransaksi =
  | { ok: true; pesan: string; status: string }
  | { ok: false; pesan: string };

const PESAN_RPC: Record<string, string> = {
  HARUS_ADMIN: "Akses admin diperlukan.",
  TRANSAKSI_TIDAK_ADA: "Transaksi tidak ditemukan.",
  EMAIL_KOSONG: "Email transaksi kosong; tidak bisa diterapkan manual.",
  NOMINAL_TIDAK_CUKUP:
    "Nominal transaksi kurang dari harga paket. Periksa bukti pembayaran.",
  USER_TIDAK_ADA:
    "Akun peserta dengan email transaksi belum terdaftar. Minta peserta mendaftar dulu, lalu terapkan ulang.",
  TRYOUT_TIDAK_DIKETAHUI:
    "Transaksi eceran belum terhubung ke tryout mana pun. Peserta perlu memilih tryout dulu sebelum membayar.",
};

export async function terapkanTransaksiManual(
  refId: string,
): Promise<HasilTerapkanTransaksi> {
  await wajibAdmin();
  if (!refId || refId.trim().length > 200) {
    return { ok: false, pesan: "Ref ID transaksi tidak valid." };
  }
  const supabase = await createClient();

  let data: string | null = null;
  let error: unknown = null;
  try {
    const hasil = await supabase.rpc("terapkan_transaksi_manual", {
      p_ref_id: refId.trim(),
    });
    data = hasil.data;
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
        return { ok: false, pesan };
      }
    }
    return { ok: false, pesan: "Gagal menerapkan transaksi. Coba lagi." };
  }

  if (data === "duplikat") {
    return {
      ok: true,
      status: "duplikat",
      pesan: "Transaksi sudah pernah diterapkan.",
    };
  }
  if (data !== "diterapkan") {
    return { ok: false, pesan: "Gagal menerapkan transaksi. Coba lagi." };
  }

  revalidatePath("/admin/transaksi");
  revalidatePath("/admin");
  revalidatePath("/dashboard");
  revalidatePath("/paket-saya");
  return {
    ok: true,
    status: "diterapkan",
    pesan: "Transaksi diterapkan manual.",
  };
}
