"use server";

import { createClient } from "@/lib/supabase/server";
import { uuidSchema } from "@/lib/validation/cat";

export type HasilCatatNiatEceran =
  | { ok: true; status: "ok" | "sudah_akses" | "sudah_premium" }
  | { ok: false; pesan: string };

const PESAN_RPC: Record<string, string> = {
  HARUS_LOGIN: "Sesi login kamu sudah berakhir. Silakan masuk lagi.",
  SESI_BERGANTI:
    "Akun ini baru saja masuk di perangkat lain. Sesi ini sudah berakhir; silakan masuk lagi.",
  TRYOUT_TIDAK_ADA: "Tryout tidak ditemukan atau sudah tidak tersedia.",
  TRYOUT_GRATIS: "Tryout ini gratis. Kamu bisa langsung mengerjakannya.",
};

export async function catatNiatEceran(
  tryoutId: string,
): Promise<HasilCatatNiatEceran> {
  const parsed = uuidSchema.safeParse(tryoutId);
  if (!parsed.success) return { ok: false, pesan: "Tryout tidak valid." };

  const supabase = await createClient();

  let data: string | null = null;
  let error: unknown = null;
  try {
    const hasil = await supabase.rpc("catat_niat_eceran", {
      p_tryout_id: parsed.data,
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
      if (mentah.includes(kode)) return { ok: false, pesan };
    }
    return {
      ok: false,
      pesan: "Gagal menyiapkan pembayaran. Coba lagi sebentar lagi.",
    };
  }

  if (data === "ok" || data === "sudah_akses" || data === "sudah_premium") {
    return { ok: true, status: data };
  }
  return {
    ok: false,
    pesan: "Gagal menyiapkan pembayaran. Coba lagi sebentar lagi.",
  };
}
