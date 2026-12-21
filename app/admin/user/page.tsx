import type { Metadata } from "next";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { UserAdminContoh } from "@/lib/data-contoh";
import { AdminPageHeader } from "@/components/admin/AdminUi";
import { UserClient } from "@/components/admin/UserClient";

export const instant = false;

export const metadata: Metadata = {
  title: "User",
};

export default async function AdminUserPage() {
  await connection();
  const supabase = await createClient();
  const [profilRes, sesiRes] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, nama, email, role, premium_sampai, created_at")
      .order("created_at", { ascending: false }),
    supabase.from("sesi_tryout").select("user_id"),
  ]);

  if (profilRes.error) throw new Error("Gagal memuat daftar user.");
  if (sesiRes.error) throw new Error("Gagal memuat jumlah sesi user.");

  const hitungSesi = new Map<string, number>();
  for (const sesi of sesiRes.data ?? []) {
    hitungSesi.set(sesi.user_id, (hitungSesi.get(sesi.user_id) ?? 0) + 1);
  }

  const daftar: UserAdminContoh[] = (profilRes.data ?? []).map((profil) => ({
    id: profil.id,
    nama: profil.nama ?? "Tanpa nama",
    email: profil.email,
    role: profil.role === "admin" ? "admin" : "peserta",
    premiumSampai: profil.premium_sampai,
    createdAt: profil.created_at,
    jumlahSesi: hitungSesi.get(profil.id) ?? 0,
  }));

  return (
    <div className="flex flex-col gap-5">
      <AdminPageHeader
        judul="User"
        deskripsi="Lihat daftar peserta dan admin, status premium, serta aktivitas tryoutnya."
      />
      <UserClient daftar={daftar} />
    </div>
  );
}
