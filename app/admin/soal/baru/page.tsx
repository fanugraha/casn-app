import type { Metadata } from "next";
import {
  type KategoriSoal,
  type OpsiContoh,
} from "@/lib/data-contoh";
import { AdminPageHeader } from "@/components/admin/AdminUi";
import { FormSoal } from "@/components/admin/FormSoal";

export const metadata: Metadata = {
  title: "Tambah Soal",
};

const LABEL_OPSI = ["A", "B", "C", "D", "E"] as const;

function opsiKosong(kategori: KategoriSoal): OpsiContoh[] {
  return LABEL_OPSI.map((label, indeks) => ({
    id: `baru-${label}`,
    label,
    teks: "",
    nilai:
      kategori === "tkp" ? Math.min(5, indeks + 1) : indeks === 0 ? 5 : 0,
    gambarUrl: "",
    gambarPreviewUrl: null,
  }));
}

export default function AdminSoalBaruPage() {
  return (
    <div className="flex flex-col gap-5">
      <AdminPageHeader
        judul="Tambah soal"
        deskripsi="Isi pertanyaan, opsi A–E, nilai, dan pembahasan. Soal tidak akan tampil ke peserta sampai dimasukkan ke tryout."
      />
      <FormSoal
        mode="baru"
        awal={{
          kategori: "twk",
          level: "sedang",
          status: "draf",
          subTopik: "",
          pertanyaan: "",
          gambarUrl: "",
          gambarPreviewUrl: null,
          pembahasan: "",
          opsi: opsiKosong("twk"),
        }}
      />
    </div>
  );
}
