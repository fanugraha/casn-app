import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type ProfilPeserta = {
  id: string;
  email: string;
  nama: string | null;
  role: "peserta" | "admin";
  premium_sampai: string | null;
};

export async function ambilProfil(): Promise<ProfilPeserta | null> {
  // Tandai render terjadi saat request agar pembacaan waktu (new Date) aman.
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profil } = await supabase
    .from("profiles")
    .select("id, email, nama, role, premium_sampai")
    .eq("id", user.id)
    .maybeSingle();

  if (!profil) return null;

  return {
    ...profil,
    role: profil.role === "admin" ? "admin" : "peserta",
  };
}

export async function wajibLogin(): Promise<ProfilPeserta> {
  const profil = await ambilProfil();
  if (!profil) redirect("/login");
  return profil;
}

export async function wajibAdmin(): Promise<ProfilPeserta> {
  const profil = await ambilProfil();
  if (!profil) redirect("/login");
  if (profil.role !== "admin") redirect("/dashboard");
  return profil;
}

export function sedangPremium(profil: Pick<ProfilPeserta, "premium_sampai">, sekarang = new Date()) {
  if (!profil.premium_sampai) return false;
  const sampai = new Date(profil.premium_sampai);
  return Number.isFinite(sampai.getTime()) && sampai > sekarang;
}
