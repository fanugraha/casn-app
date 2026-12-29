"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { emailSchema } from "@/lib/validation/auth";
import { uuidSchema } from "@/lib/validation/cat";

export type AktivasiState = { ok?: boolean; pesan?: string } | undefined;

async function originRequest(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto =
    h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

function pesanErrorOtp(error: { message?: string; code?: string; status?: number }) {
  const pesan = (error.message ?? "").toLowerCase();
  const kode = error.code ?? "";
  if (
    kode === "over_email_send_rate_limit" ||
    kode === "over_request_rate_limit" ||
    error.status === 429 ||
    pesan.includes("rate limit") ||
    pesan.includes("too many")
  ) {
    return "Terlalu banyak permintaan email. Coba lagi beberapa menit lagi.";
  }
  if (pesan.includes("email address") && pesan.includes("invalid")) {
    return "Email tidak valid. Gunakan alamat email aktif.";
  }
  return "Gagal mengirim tautan aktivasi. Coba lagi sebentar lagi.";
}

export async function kirimTautanAktivasi(
  _prev: AktivasiState,
  formData: FormData,
): Promise<AktivasiState> {
  const parsed = emailSchema.safeParse(formData.get("email"));
  if (!parsed.success) {
    return { ok: false, pesan: parsed.error.issues[0]?.message ?? "Email tidak valid." };
  }

  const origin = await originRequest();
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email: parsed.data,
    options: {
      shouldCreateUser: true,
      emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent("/aktivasi")}`,
    },
  });

  if (error) {
    return { ok: false, pesan: pesanErrorOtp(error) };
  }

  return {
    ok: true,
    pesan:
      "Tautan aktivasi sudah dikirim jika email valid. Cek Inbox dan folder Spam, lalu klik tautannya untuk masuk otomatis.",
  };
}

const PESAN_KLAIM: Record<string, string> = {
  TRANSAKSI_TIDAK_ADA: "Transaksi pembayaran tidak ditemukan.",
  BUKAN_MILIK_ANDA: "Transaksi ini bukan milik akun dengan email saat ini.",
  BUKAN_ECERAN: "Transaksi ini bukan paket 1 tryout.",
  SUDAH_DITERAPKAN: "Transaksi ini sudah diterapkan ke tryout lain.",
  TIDAK_BISA_DIKLAIM:
    "Transaksi ini belum bisa diklaim otomatis. Hubungi admin lewat halaman Kontak dengan menyertakan Ref ID.",
  SUDAH_ADA_TRYOUT: "Transaksi ini sudah terhubung ke tryout.",
  TRYOUT_TIDAK_ADA: "Tryout tidak ditemukan atau sudah tidak tersedia.",
  SUDAH_AKSES: "Kamu sudah punya akses ke tryout ini. Pilih tryout lain.",
};

export type HasilKlaimEceran =
  | { ok: true; pesan: string; status: "diterapkan" | "duplikat" }
  | { ok: false; pesan: string };

export async function klaimEceranPending(
  refId: string,
  tryoutId: string,
): Promise<HasilKlaimEceran> {
  const ref = typeof refId === "string" ? refId.trim() : "";
  if (!ref || ref.length > 200) {
    return { ok: false, pesan: "Ref ID transaksi tidak valid." };
  }
  const parsedTryout = uuidSchema.safeParse(tryoutId);
  if (!parsedTryout.success) {
    return { ok: false, pesan: "Pilih tryout yang valid." };
  }

  const supabase = await createClient();
  let data: string | null = null;
  let error: unknown = null;
  try {
    const hasil = await supabase.rpc("klaim_eceran_pending", {
      p_ref_id: ref,
      p_tryout_id: parsedTryout.data,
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
    for (const kode of ["HARUS_LOGIN", "SESI_BERGANTI"]) {
      if (mentah.includes(kode)) redirect("/login?error=sesi-berganti");
    }
    for (const [kode, pesan] of Object.entries(PESAN_KLAIM)) {
      if (mentah.includes(kode)) return { ok: false, pesan };
    }
    return { ok: false, pesan: "Gagal mengaktifkan tryout. Coba lagi sebentar lagi." };
  }

  if (data === "diterapkan" || data === "duplikat") {
    revalidatePath("/aktivasi");
    revalidatePath("/dashboard");
    revalidatePath("/paket-saya");
    revalidatePath("/transaksi");
    return {
      ok: true,
      status: data,
      pesan:
        data === "duplikat"
          ? "Tryout ini sudah aktif di akunmu."
          : "Akses tryout sudah aktif. Selamat belajar!",
    };
  }

  return { ok: false, pesan: "Gagal mengaktifkan tryout. Coba lagi sebentar lagi." };
}
