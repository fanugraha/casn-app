import type { Metadata } from "next";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { uuidSchema } from "@/lib/validation/cat";
import {
  ambilUrlGambar,
  petakanUrlGambarSoal,
} from "@/lib/gambar-soal";
import type {
  KategoriSoal,
  LevelSoal,
  OpsiContoh,
  StatusSoal,
} from "@/lib/data-contoh";
import { AdminPageHeader } from "@/components/admin/AdminUi";
import { FormSoal } from "@/components/admin/FormSoal";

export const instant = false;

export const metadata: Metadata = {
  title: "Edit Soal",
};

const LABEL_OPSI = ["A", "B", "C", "D", "E"] as const;

type Props = {
  params: Promise<{ soalId: string }>;
};

export default async function AdminEditSoalPage({ params }: Props) {
  const { soalId } = await params;
  if (!uuidSchema.safeParse(soalId).success) notFound();

  await connection();
  const supabase = await createClient();
  const { data: soal, error } = await supabase
    .from("soal")
    .select(
      "id, kode, kategori, level, status, sub_topik, pertanyaan, gambar_url, pembahasan, updated_at, opsi_soal(label, teks, nilai, gambar_url)",
    )
    .eq("id", soalId)
    .maybeSingle();

  if (error) throw new Error("Gagal memuat soal.");
  if (!soal) notFound();

  const daftarOpsi = soal.opsi_soal ?? [];
  const petaGambar = await petakanUrlGambarSoal(supabase, [
    soal.gambar_url,
    ...daftarOpsi.map((item) => item.gambar_url),
  ]);

  const opsiTersimpan = new Map(
    daftarOpsi.map((item) => [item.label, item]),
  );
  const opsi: OpsiContoh[] = LABEL_OPSI.map((label) => {
    const ada = opsiTersimpan.get(label);
    return {
      id: `${soal.id}-${label}`,
      label,
      teks: ada?.teks ?? "",
      nilai: ada?.nilai ?? 0,
      gambarUrl: ada?.gambar_url ?? "",
      gambarPreviewUrl: ambilUrlGambar(petaGambar, ada?.gambar_url),
    };
  });

  return (
    <div className="flex flex-col gap-5">
      <AdminPageHeader
        judul={`Edit soal ${soal.kode}`}
        deskripsi="Perbarui isi soal, opsi, level, status, atau pembahasan. Perubahan dari admin lain terdeteksi lewat updated_at."
      />
      <FormSoal
        mode="edit"
        awal={{
          id: soal.id,
          kategori: soal.kategori as KategoriSoal,
          level: soal.level as LevelSoal,
          status: soal.status as StatusSoal,
          subTopik: soal.sub_topik ?? "",
          pertanyaan: soal.pertanyaan,
          gambarUrl: soal.gambar_url ?? "",
          gambarPreviewUrl: ambilUrlGambar(petaGambar, soal.gambar_url),
          pembahasan: soal.pembahasan ?? "",
          updatedAt: soal.updated_at,
          opsi,
        }}
      />
    </div>
  );
}
