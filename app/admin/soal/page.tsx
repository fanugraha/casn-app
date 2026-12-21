import type { Metadata } from "next";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type {
  KategoriSoal,
  LevelSoal,
  SoalAdminContoh,
  StatusSoal,
} from "@/lib/data-contoh";
import { AdminPageHeader } from "@/components/admin/AdminUi";
import { DaftarSoalAdmin } from "@/components/admin/DaftarSoalAdmin";
import { TautanTombol } from "@/components/ui-ext/TautanTombol";

export const instant = false;

export const metadata: Metadata = {
  title: "Bank Soal",
};

export default async function AdminSoalPage() {
  await connection();
  const supabase = await createClient();
  const [soalRes, tryoutRes, tryoutSoalRes] = await Promise.all([
    supabase
      .from("soal")
      .select(
        "id, kode, kategori, sub_topik, level, status, pertanyaan, updated_at",
      )
      .order("updated_at", { ascending: false }),
    supabase.from("tryout").select("id, judul"),
    supabase.from("tryout_soal").select("soal_id, tryout_id"),
  ]);

  if (soalRes.error) throw new Error("Gagal memuat bank soal.");
  if (tryoutRes.error) throw new Error("Gagal memuat data tryout.");
  if (tryoutSoalRes.error) throw new Error("Gagal memuat pemakaian soal.");

  const petaPemakaian = new Map(
    (tryoutSoalRes.data ?? []).map((item) => [item.soal_id, item.tryout_id]),
  );

  const daftar: SoalAdminContoh[] = (soalRes.data ?? []).map((soal) => ({
    id: soal.id,
    kode: soal.kode,
    kategori: soal.kategori as KategoriSoal,
    subTopik: soal.sub_topik ?? "",
    level: soal.level as LevelSoal,
    status: soal.status as StatusSoal,
    dipakaiDi: petaPemakaian.get(soal.id) ?? null,
    pertanyaan: soal.pertanyaan,
    updatedAt: soal.updated_at,
  }));

  return (
    <div className="flex flex-col gap-5">
      <AdminPageHeader
        judul="Bank soal"
        deskripsi="Kelola soal TWK, TIU, dan TKP beserta opsi jawaban dan pembahasannya."
        aksi={
          <>
            <TautanTombol href="/admin/soal/import" variant="secondary" size="sm">
              Import CSV
            </TautanTombol>
            <TautanTombol href="/admin/soal/baru" size="sm">
              Tambah soal
            </TautanTombol>
          </>
        }
      />
      <DaftarSoalAdmin daftar={daftar} />
    </div>
  );
}
