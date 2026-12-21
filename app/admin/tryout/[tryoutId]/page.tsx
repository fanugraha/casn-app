import type { Metadata } from "next";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { uuidSchema } from "@/lib/validation/cat";
import type {
  KategoriSoal,
  LevelSoal,
  SoalAdminContoh,
  StatusSoal,
  TryoutAdminContoh,
} from "@/lib/data-contoh";
import { PenyusunTryoutClient } from "@/components/admin/PenyusunTryoutClient";

export const instant = false;

export const metadata: Metadata = {
  title: "Susun Tryout",
};

type Props = {
  params: Promise<{ tryoutId: string }>;
};

export default async function AdminSusunTryoutPage({ params }: Props) {
  const { tryoutId } = await params;
  if (!uuidSchema.safeParse(tryoutId).success) notFound();

  await connection();
  const supabase = await createClient();

  const [tryoutRes, soalRes, tryoutSoalRes] = await Promise.all([
    supabase
      .from("tryout")
      .select(
        "id, judul, deskripsi, durasi_menit, gratis, aktif, urutan, updated_at",
      )
      .eq("id", tryoutId)
      .maybeSingle(),
    supabase
      .from("soal")
      .select(
        "id, kode, kategori, sub_topik, level, status, pertanyaan, updated_at",
      ),
    supabase.from("tryout_soal").select("tryout_id, soal_id, nomor"),
  ]);

  if (tryoutRes.error) throw new Error("Gagal memuat tryout.");
  if (!tryoutRes.data) notFound();
  if (soalRes.error) throw new Error("Gagal memuat bank soal.");
  if (tryoutSoalRes.error) throw new Error("Gagal memuat susunan tryout.");

  const petaDipakai = new Map<string, string>();
  for (const item of tryoutSoalRes.data ?? []) {
    petaDipakai.set(item.soal_id, item.tryout_id);
  }

  const semuaSoal: SoalAdminContoh[] = (soalRes.data ?? []).map((soal) => ({
    id: soal.id,
    kode: soal.kode,
    kategori: soal.kategori as KategoriSoal,
    subTopik: soal.sub_topik ?? "",
    level: soal.level as LevelSoal,
    status: soal.status as StatusSoal,
    dipakaiDi: petaDipakai.get(soal.id) ?? null,
    pertanyaan: soal.pertanyaan,
    updatedAt: soal.updated_at,
  }));

  const petaSoal = new Map(semuaSoal.map((soal) => [soal.id, soal]));
  const terpilihAwal = (tryoutSoalRes.data ?? [])
    .filter((item) => item.tryout_id === tryoutId)
    .sort((a, b) => a.nomor - b.nomor)
    .flatMap((item) => {
      const soal = petaSoal.get(item.soal_id);
      return soal ? [{ ...soal, nomor: item.nomor }] : [];
    });

  const hitung = { twk: 0, tiu: 0, tkp: 0 };
  for (const item of terpilihAwal) hitung[item.kategori] += 1;

  const tryout: TryoutAdminContoh = {
    id: tryoutRes.data.id,
    judul: tryoutRes.data.judul,
    deskripsi: tryoutRes.data.deskripsi ?? "",
    durasiMenit: tryoutRes.data.durasi_menit,
    gratis: tryoutRes.data.gratis,
    aktif: tryoutRes.data.aktif,
    urutan: tryoutRes.data.urutan,
    jumlahSoal: terpilihAwal.length,
    twk: hitung.twk,
    tiu: hitung.tiu,
    tkp: hitung.tkp,
    updatedAt: tryoutRes.data.updated_at,
  };

  return (
    <PenyusunTryoutClient
      tryout={tryout}
      bank={semuaSoal.filter((soal) => soal.status === "siap")}
      terpilihAwal={terpilihAwal}
    />
  );
}
