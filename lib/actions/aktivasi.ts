"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { emailSchema } from "@/lib/validation/auth";
import { uuidSchema } from "@/lib/validation/cat";

export type AktivasiState =
  | { ok?: boolean; pesan?: string; url?: string }
  | undefined;

async function originRequest(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto =
    h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export async function klaimDenganRef(
  _prev: AktivasiState,
  formData: FormData,
): Promise<AktivasiState> {
  const parsedEmail = emailSchema.safeParse(formData.get("email"));
  if (!parsedEmail.success) {
    return {
      ok: false,
      pesan: parsedEmail.error.issues[0]?.message ?? "Email tidak valid.",
    };
  }

  const refId = String(formData.get("refId") ?? "").trim();
  if (refId.length < 4 || refId.length > 200) {
    return { ok: false, pesan: "Ref ID / nomor transaksi Lynk tidak valid." };
  }

  let transaksi: {
    email: string | null;
    status: string;
    jenis: string;
  } | null = null;
  try {
    const admin = createAdminClient();
    const { data, error } = await admin
      .from("transaksi")
      .select("email, status, jenis")
      .eq("ref_id", refId)
      .maybeSingle();
    if (error) {
      console.error("Gagal memeriksa transaksi klaim Lynk");
      return { ok: false, pesan: "Gagal memeriksa pembayaran. Coba lagi sebentar lagi." };
    }
    transaksi = data;
  } catch {
    console.error("Klien admin Supabase belum siap");
    return { ok: false, pesan: "Layanan aktivasi belum siap. Hubungi admin dulu, ya." };
  }

  const email = parsedEmail.data;
  const emailTransaksi = transaksi?.email?.trim().toLowerCase() ?? "";
  if (!transaksi || emailTransaksi !== email) {
    return {
      ok: false,
      pesan: "Email atau Ref ID tidak cocok dengan transaksi pembayaran.",
    };
  }

  if (transaksi.status === "perlu_cek" || transaksi.jenis === "tidak_diketahui") {
    return {
      ok: false,
      pesan:
        "Pembayaran ini masih perlu dicek admin. Hubungi halaman Kontak dengan menyertakan Ref ID.",
    };
  }
  if (transaksi.status !== "pending_user" && transaksi.status !== "diterapkan") {
    return {
      ok: false,
      pesan:
        "Status pembayaran belum bisa diaktivasi otomatis. Hubungi halaman Kontak dengan menyertakan Ref ID.",
    };
  }

  let verifikasiUrl = "";
  try {
    const admin = createAdminClient();
    const origin = await originRequest();
    const { data, error } = await admin.auth.admin.generateLink({
      type: "magiclink",
      email,
      options: {
        redirectTo: `${origin}/auth/callback?next=${encodeURIComponent("/aktivasi")}`,
      },
    });
    const tokenHash = data?.properties?.hashed_token;
    const tipe = data?.properties?.verification_type;
    if (error || !tokenHash || !tipe) {
      console.error("Gagal membuat tautan sesi aktivasi");
      return { ok: false, pesan: "Gagal membuat sesi aktivasi. Coba lagi sebentar lagi." };
    }
    const callback = new URL("/auth/callback", origin);
    callback.searchParams.set("token_hash", tokenHash);
    callback.searchParams.set("type", tipe);
    callback.searchParams.set("next", "/aktivasi");
    verifikasiUrl = callback.toString();
  } catch {
    console.error("Gagal membuat tautan sesi aktivasi");
    return { ok: false, pesan: "Gagal membuat sesi aktivasi. Coba lagi sebentar lagi." };
  }

  return { ok: true, url: verifikasiUrl };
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
