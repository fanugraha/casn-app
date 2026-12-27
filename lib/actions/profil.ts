"use server";

import { revalidatePath } from "next/cache";
import { wajibLogin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { klaimSesiTunggal } from "@/lib/sesi-tunggal";
import { namaSchema, ubahPasswordSchema } from "@/lib/validation/profil";

export type HasilProfil =
  | { ok: true; pesan: string; nama?: string }
  | { ok: false; pesan: string };

export async function simpanNama(input: unknown): Promise<HasilProfil> {
  await wajibLogin();
  const parsed = namaSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      pesan: parsed.error.issues[0]?.message ?? "Nama tidak valid.",
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("ubah_nama_sendiri", {
    p_nama: parsed.data.nama,
  });

  if (error) {
    const pesan = String(error.message ?? "").toUpperCase();
    if (pesan.includes("NAMA_TIDAK_VALID")) {
      return { ok: false, pesan: "Nama harus 2–80 karakter." };
    }
    return { ok: false, pesan: "Gagal memperbarui profil. Coba lagi." };
  }

  revalidatePath("/profil");
  revalidatePath("/dashboard");
  return { ok: true, pesan: "Profil berhasil diperbarui.", nama: data };
}

export async function ubahPassword(input: unknown): Promise<HasilProfil> {
  await wajibLogin();
  const parsed = ubahPasswordSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      pesan: parsed.error.issues[0]?.message ?? "Data password tidak valid.",
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError || !user?.email) {
    return { ok: false, pesan: "Sesi login berakhir. Silakan masuk lagi." };
  }

  const { error: verifikasiError } = await supabase.auth.signInWithPassword({
    email: user.email,
    password: parsed.data.current,
  });
  if (verifikasiError) {
    return { ok: false, pesan: "Password lama tidak sesuai." };
  }

  // Verifikasi password lama membuat sesi login baru; klaim ulang sebagai sesi aktif.
  if (!(await klaimSesiTunggal(supabase))) {
    return {
      ok: false,
      pesan: "Sesi login gagal diperbarui. Silakan masuk lagi lalu coba ubah password.",
    };
  }

  const { error: updateError } = await supabase.auth.updateUser({
    password: parsed.data.baru,
  });
  if (updateError) {
    return { ok: false, pesan: "Gagal mengubah password. Coba lagi." };
  }

  return { ok: true, pesan: "Password berhasil diubah." };
}
