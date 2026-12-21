import type { Metadata } from "next";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { KategoriSoal, TryoutAdminContoh } from "@/lib/data-contoh";
import { AdminPageHeader } from "@/components/admin/AdminUi";
import { TryoutAdminList } from "@/components/admin/TryoutAdminList";

export const instant = false;

export const metadata: Metadata = {
  title: "Kelola Tryout",
};

export default async function AdminTryoutPage() {
  await connection();
  const supabase = await createClient();
  const [tryoutRes, tryoutSoalRes, soalRes] = await Promise.all([
    supabase
      .from("tryout")
      .select("id, judul, deskripsi, durasi_menit, gratis, aktif, urutan, updated_at")
      .order("urutan", { ascending: true })
      .order("judul", { ascending: true }),
    supabase.from("tryout_soal").select("tryout_id, soal_id"),
    supabase.from("soal").select("id, kategori"),
  ]);

  if (tryoutRes.error) throw new Error("Gagal memuat daftar tryout.");
  if (tryoutSoalRes.error) throw new Error("Gagal memuat susunan tryout.");
  if (soalRes.error) throw new Error("Gagal memuat kategori soal.");

  const kategoriSoal = new Map(
    (soalRes.data ?? []).map((item) => [
      item.id,
      item.kategori as KategoriSoal,
    ]),
  );
  const hitung = new Map<
    string,
    { total: number; twk: number; tiu: number; tkp: number }
  >();
  for (const item of tryoutSoalRes.data ?? []) {
    const kategori = kategoriSoal.get(item.soal_id);
    if (!kategori) continue;
    const angka = hitung.get(item.tryout_id) ?? {
      total: 0,
      twk: 0,
      tiu: 0,
      tkp: 0,
    };
    angka.total += 1;
    angka[kategori] += 1;
    hitung.set(item.tryout_id, angka);
  }

  const daftar: TryoutAdminContoh[] = (tryoutRes.data ?? []).map((tryout) => {
    const angka = hitung.get(tryout.id) ?? { total: 0, twk: 0, tiu: 0, tkp: 0 };
    return {
      id: tryout.id,
      judul: tryout.judul,
      deskripsi: tryout.deskripsi ?? "",
      durasiMenit: tryout.durasi_menit,
      gratis: tryout.gratis,
      aktif: tryout.aktif,
      urutan: tryout.urutan,
      jumlahSoal: angka.total,
      twk: angka.twk,
      tiu: angka.tiu,
      tkp: angka.tkp,
      updatedAt: tryout.updated_at,
    };
  });

  return (
    <div className="flex flex-col gap-5">
      <AdminPageHeader
        judul="Tryout"
        deskripsi="Buat paket tryout, atur status gratis/premium, dan susun 110 soal unik per paket."
      />
      <TryoutAdminList daftar={daftar} />
    </div>
  );
}
