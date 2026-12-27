"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { safeNextPath } from "@/lib/next-path";
import { klaimSesiTunggal } from "@/lib/sesi-tunggal";
import { daftarSchema, masukSchema } from "@/lib/validation/auth";

export type AuthState = { error?: string; pesan?: string } | undefined;

type ErrorAuth = { message?: string; code?: string; status?: number };

function pesanError(error: ErrorAuth): string {
  const pesan = (error.message ?? "").toLowerCase();
  const kode = error.code ?? "";

  if (pesan.includes("invalid login credentials")) {
    return "Email atau password salah.";
  }
  if (pesan.includes("email not confirmed")) {
    return "Email belum diverifikasi. Cek kotak masuk email kamu, lalu coba lagi.";
  }
  if (pesan.includes("user already registered") || kode === "user_already_exists") {
    return "Email sudah terdaftar. Silakan masuk.";
  }
  if (kode === "over_email_send_rate_limit" || kode === "over_request_rate_limit" || error.status === 429) {
    return "Terlalu banyak percobaan. Coba lagi beberapa menit lagi.";
  }
  if (pesan.includes("password should be at least")) {
    return "Password terlalu pendek.";
  }
  if (kode === "email_address_invalid" || pesan.includes("email address") && pesan.includes("invalid")) {
    return "Email tidak valid. Gunakan alamat email aktif (mis. Gmail atau Outlook).";
  }
  if (pesan.includes("weak password")) {
    return "Password terlalu lemah. Gunakan kombinasi yang lebih sulit ditebak.";
  }
  if (pesan.includes("provider is not enabled")) {
    return "Login Google belum diaktifkan. Silakan pakai email dan password.";
  }
  return "Terjadi kesalahan. Coba lagi sebentar lagi.";
}

async function originRequest(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export async function masuk(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = masukSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data tidak valid." };
  }

  const supabase = await createClient();
  const { data: masukData, error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: pesanError(error) };

  if (!(await klaimSesiTunggal(supabase))) {
    try {
      await supabase.auth.signOut({ scope: "local" });
    } catch {
      // Abaikan; login dianggap gagal.
    }
    return {
      error: "Login berhasil, tetapi sesi tidak dapat diamankan. Coba lagi.",
    };
  }

  const next = safeNextPath(formData.get("next"));
  if (next.startsWith("/admin")) {
    const { data: profil } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", masukData.user.id)
      .maybeSingle();
    if (profil?.role !== "admin") redirect("/dashboard");
  }

  redirect(next);
}

export async function daftar(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = daftarSchema.safeParse({
    nama: formData.get("nama"),
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data tidak valid." };
  }

  const next = safeNextPath(formData.get("next"));
  const origin = await originRequest();
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { full_name: parsed.data.nama },
      emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}`,
    },
  });
  if (error) return { error: pesanError(error) };

  if (data.session) {
    if (!(await klaimSesiTunggal(supabase))) {
      try {
        await supabase.auth.signOut({ scope: "local" });
      } catch {
        // Abaikan; pendaftaran dianggap belum masuk.
      }
      return {
        error: "Akun dibuat, tetapi sesi tidak dapat diamankan. Silakan masuk.",
      };
    }
    redirect(next);
  }

  return {
    pesan:
      "Pendaftaran berhasil. Cek kotak masuk email kamu untuk verifikasi, lalu masuk.",
  };
}

export async function masukGoogle(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const next = safeNextPath(formData.get("next"));
  const origin = await originRequest();
  const supabase = await createClient();

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}`,
      queryParams: { prompt: "select_account" },
    },
  });
  if (error || !data.url) return { error: pesanError(error ?? {}) };

  redirect(data.url);
}

export async function keluar() {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login");
}
