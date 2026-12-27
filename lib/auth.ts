import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { apakahPremium } from "@/lib/premium";

export type ProfilPeserta = {
  id: string;
  email: string;
  nama: string | null;
  role: "peserta" | "admin";
  premium_sampai: string | null;
};

type HasilBacaProfil = {
  profil: ProfilPeserta | null;
  sesiDiganti: boolean;
};

async function bacaProfil(): Promise<HasilBacaProfil> {
  // Tandai render terjadi saat request agar pembacaan waktu (new Date) aman.
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { profil: null, sesiDiganti: false };

  const { data: sesiValid, error: errorSesi } = await supabase.rpc(
    "cek_sesi_aktif",
  );
  if (errorSesi || sesiValid !== true) {
    if (errorSesi) console.error("Gagal memeriksa sesi aktif");
    try {
      await supabase.auth.signOut({ scope: "local" });
    } catch {
      // Cookie akan dibersihkan proxy saat request berikutnya.
    }
    return { profil: null, sesiDiganti: true };
  }

  const { data: profil } = await supabase
    .from("profiles")
    .select("id, email, nama, role, premium_sampai")
    .eq("id", user.id)
    .maybeSingle();

  if (!profil) return { profil: null, sesiDiganti: false };

  return {
    profil: {
      ...profil,
      role: profil.role === "admin" ? "admin" : "peserta",
    },
    sesiDiganti: false,
  };
}

export async function ambilProfil(): Promise<ProfilPeserta | null> {
  return (await bacaProfil()).profil;
}

export async function wajibLogin(): Promise<ProfilPeserta> {
  const { profil, sesiDiganti } = await bacaProfil();
  if (!profil) {
    redirect(sesiDiganti ? "/login?error=sesi-berganti" : "/login");
  }
  return profil;
}

export async function wajibAdmin(): Promise<ProfilPeserta> {
  const { profil, sesiDiganti } = await bacaProfil();
  if (!profil) {
    redirect(sesiDiganti ? "/login?error=sesi-berganti" : "/login");
  }
  if (profil.role !== "admin") redirect("/dashboard");
  return profil;
}

export function sedangPremium(
  profil: Pick<ProfilPeserta, "premium_sampai">,
  sekarang = new Date(),
) {
  return apakahPremium(profil.premium_sampai, sekarang);
}
