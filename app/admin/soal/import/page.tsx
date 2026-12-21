import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/AdminUi";
import { ImportSoalClient } from "@/components/admin/ImportSoalClient";
import { TautanTombol } from "@/components/ui-ext/TautanTombol";

export const metadata: Metadata = {
  title: "Import Soal",
};

export default function AdminImportSoalPage() {
  return (
    <div className="flex flex-col gap-5">
      <AdminPageHeader
        judul="Import soal CSV"
        deskripsi="Unggah file CSV sesuai template, tinjau validasi per baris, lalu import soal yang valid."
        aksi={
          <TautanTombol href="/admin/soal" variant="secondary" size="sm">
            Kembali ke bank soal
          </TautanTombol>
        }
      />
      <ImportSoalClient />
    </div>
  );
}
