"use client";

import { useRef, useState } from "react";
import {
  imporSoalCsv,
  pratinjauImportCsv,
  type HasilImporSoal,
  type HasilPratinjauImport,
} from "@/lib/actions/soal";
import { Badge } from "@/components/ui-ext/Badge";
import { Button } from "@/components/ui-ext/Button";
import { Card } from "@/components/ui-ext/Card";
import { TautanTombol } from "@/components/ui-ext/TautanTombol";

type Tahap = "pilih" | "memuat" | "pratinjau" | "impor" | "sukses";
type PratinjauOk = Extract<HasilPratinjauImport, { ok: true }>;
type ImporOk = Extract<HasilImporSoal, { ok: true }>;

const TEMPLATE_CSV = `kategori,sub_topik,level,pertanyaan,opsi_a,nilai_a,opsi_b,nilai_b,opsi_c,nilai_c,opsi_d,nilai_d,opsi_e,nilai_e,pembahasan,sumber
twk,Pancasila,sedang,Contoh pertanyaan TWK?,Opsi A,5,Opsi B,0,Opsi C,0,Opsi D,0,Opsi E,0,Contoh pembahasan,`;

export function ImportSoalClient() {
  const [tahap, setTahap] = useState<Tahap>("pilih");
  const [namaFile, setNamaFile] = useState<string | null>(null);
  const [isiCsv, setIsiCsv] = useState("");
  const [pratinjau, setPratinjau] = useState<PratinjauOk | null>(null);
  const [hasilImpor, setHasilImpor] = useState<ImporOk | null>(null);
  const [galat, setGalat] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function pakaiFile(file: File) {
    setGalat(null);
    setNamaFile(file.name);

    if (!/\.csv$/i.test(file.name)) {
      setTahap("pilih");
      setGalat(
        "Saat ini import mendukung file CSV. Simpan Excel sebagai CSV lalu unggah lagi.",
      );
      return;
    }
    if (file.size > 2_000_000) {
      setTahap("pilih");
      setGalat("Ukuran file terlalu besar (maks ±2 MB).");
      return;
    }

    setTahap("memuat");
    try {
      const teks = await file.text();
      const hasil = await pratinjauImportCsv(teks);
      if (!hasil.ok) {
        setTahap("pilih");
        setGalat(hasil.pesan);
        return;
      }
      setIsiCsv(teks);
      setPratinjau(hasil);
      setTahap("pratinjau");
    } catch {
      setTahap("pilih");
      setGalat("Gagal membaca file. Coba unggah ulang.");
    }
  }

  function unduhTemplate() {
    const blob = new Blob([TEMPLATE_CSV], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const tautan = document.createElement("a");
    tautan.href = url;
    tautan.download = "template-soal.csv";
    document.body.appendChild(tautan);
    tautan.click();
    tautan.remove();
    URL.revokeObjectURL(url);
  }

  async function mulaiImpor() {
    if (tahap === "impor" || !pratinjau) return;
    setGalat(null);
    setTahap("impor");
    try {
      const hasil = await imporSoalCsv(isiCsv);
      if (!hasil.ok) {
        setGalat(hasil.pesan);
        setTahap("pratinjau");
        return;
      }
      setHasilImpor(hasil);
      setTahap("sukses");
    } catch {
      setGalat("Koneksi bermasalah saat import. Coba lagi.");
      setTahap("pratinjau");
    }
  }

  function ulangi() {
    setTahap("pilih");
    setNamaFile(null);
    setIsiCsv("");
    setPratinjau(null);
    setHasilImpor(null);
    setGalat(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <div className="flex flex-col gap-5">
      <ol className="flex flex-wrap items-center gap-2 text-xs text-neutral-500">
        <li className={tahap === "pilih" ? "font-semibold text-brand-700" : ""}>
          1. Pilih file
        </li>
        <li aria-hidden>→</li>
        <li
          className={
            tahap === "pratinjau" || tahap === "memuat"
              ? "font-semibold text-brand-700"
              : ""
          }
        >
          2. Pratinjau & validasi
        </li>
        <li aria-hidden>→</li>
        <li
          className={
            tahap === "sukses" || tahap === "impor"
              ? "font-semibold text-brand-700"
              : ""
          }
        >
          3. Selesai
        </li>
      </ol>

      {galat ? (
        <p
          role="alert"
          className="rounded-control border border-danger-100 bg-danger-50 px-3 py-2 text-sm text-danger-700"
        >
          {galat}
        </p>
      ) : null}

      {tahap === "pilih" ? (
        <Card className="flex flex-col gap-4">
          <div>
            <h2 className="text-base font-semibold text-foreground">
              Unggah file soal
            </h2>
            <p className="mt-1 text-sm text-neutral-500">
              Format CSV sesuai template; untuk Excel, simpan dulu sebagai CSV.
              Soal duplikat di file atau bank soal akan ditolak.
            </p>
          </div>

          <label
            htmlFor="file-soal"
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              const file = event.dataTransfer.files?.[0];
              if (file) void pakaiFile(file);
            }}
            className="flex cursor-pointer flex-col items-center gap-2 rounded-card border-2 border-dashed border-brand-200 bg-brand-50/40 px-4 py-10 text-center transition-colors hover:border-brand-500 hover:bg-brand-50"
          >
            <span className="inline-flex size-11 items-center justify-center rounded-full bg-brand-100 text-lg font-semibold text-brand-700">
              +
            </span>
            <span className="text-sm font-medium text-foreground">
              Klik untuk pilih file, atau tarik file ke sini
            </span>
            <span className="text-xs text-neutral-500">CSV (maks 2 MB)</span>
            <input
              ref={inputRef}
              id="file-soal"
              type="file"
              accept=".csv,text/csv"
              className="sr-only"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void pakaiFile(file);
              }}
            />
          </label>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-control border border-neutral-100 bg-brand-50/30 px-4 py-3">
            <div className="text-sm">
              <p className="font-medium text-foreground">Belum punya file?</p>
              <p className="text-xs text-neutral-500">
                Unduh template CSV kolom{" "}
                <code className="break-all">
                  kategori,sub_topik,level,pertanyaan,opsi_a,…,pembahasan,sumber
                </code>
                .
              </p>
            </div>
            <Button type="button" variant="secondary" size="sm" onClick={unduhTemplate}>
              Unduh template
            </Button>
          </div>
        </Card>
      ) : null}

      {tahap === "memuat" ? (
        <Card className="flex items-center gap-3 py-8" role="status" aria-live="polite">
          <span
            aria-hidden
            className="size-5 animate-spin rounded-full border-2 border-brand-600 border-t-transparent"
          />
          <p className="text-sm text-neutral-500">
            Memeriksa file {namaFile ?? "CSV"}…
          </p>
        </Card>
      ) : null}

      {(tahap === "pratinjau" || tahap === "impor") && pratinjau ? (
        <div className="flex flex-col gap-4">
          <Card className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground">
                {namaFile ?? "file-soal.csv"}
              </p>
              <p className="text-xs text-neutral-500">
                {pratinjau.total} baris terbaca dari file
              </p>
            </div>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={ulangi}
              disabled={tahap === "impor"}
            >
              Ganti file
            </Button>
          </Card>

          <div className="grid gap-3 sm:grid-cols-3">
            <Card className="p-4">
              <p className="text-xs text-neutral-500">Total baris</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums text-foreground">
                {pratinjau.total}
              </p>
            </Card>
            <Card className="border-success-100 bg-success-50 p-4">
              <p className="text-xs text-success-700">Siap diimport</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums text-success-700">
                {pratinjau.valid}
              </p>
            </Card>
            <Card className="border-danger-100 bg-danger-50 p-4">
              <p className="text-xs text-danger-700">Baris gagal</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums text-danger-700">
                {pratinjau.gagal.length}
              </p>
            </Card>
          </div>

          <Card className="flex flex-col gap-3 p-4">
            <h2 className="text-sm font-semibold text-foreground">
              Laporan baris gagal
            </h2>
            {pratinjau.gagal.length === 0 ? (
              <p className="text-sm text-neutral-500">
                Semua baris valid dan siap diimport.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[520px] text-left text-sm">
                  <thead className="text-xs text-neutral-500">
                    <tr>
                      <th className="pb-2 pr-3 font-medium">Baris</th>
                      <th className="pb-2 font-medium">Alasan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pratinjau.gagal.map((item) => (
                      <tr key={item.baris} className="align-top">
                        <td className="py-1.5 pr-3 tabular-nums text-neutral-500">
                          {item.baris}
                        </td>
                        <td className="py-1.5 text-foreground">{item.alasan}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <p className="text-xs text-neutral-500">
              Baris gagal tidak disimpan. Perbaiki file lalu unggah ulang, atau
              lanjutkan import baris yang valid.
            </p>
          </Card>

          <Card className="flex flex-col gap-3 p-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-foreground">
                Pratinjau baris valid
              </h2>
              <span className="text-xs text-neutral-500">
                Menampilkan {pratinjau.contohValid.length} dari {pratinjau.valid}
              </span>
            </div>
            {pratinjau.contohValid.length === 0 ? (
              <p className="text-sm text-neutral-500">
                Tidak ada baris valid untuk ditampilkan.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[600px] text-left text-sm">
                  <thead className="text-xs text-neutral-500">
                    <tr>
                      <th className="pb-2 pr-3 font-medium">Baris</th>
                      <th className="pb-2 pr-3 font-medium">Kategori</th>
                      <th className="pb-2 pr-3 font-medium">Sub topik</th>
                      <th className="pb-2 font-medium">Pertanyaan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pratinjau.contohValid.map((item) => (
                      <tr key={item.baris} className="align-top">
                        <td className="py-1.5 pr-3 tabular-nums text-neutral-500">
                          {item.baris}
                        </td>
                        <td className="py-1.5 pr-3">
                          <Badge tone="brand">
                            {item.kategori.toUpperCase()}
                          </Badge>
                        </td>
                        <td className="py-1.5 pr-3 text-neutral-500">
                          {item.subTopik || "-"}
                        </td>
                        <td className="py-1.5 text-foreground">
                          {item.pertanyaan}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          <div className="flex flex-wrap items-center justify-end gap-2">
            <TautanTombol href="/admin/soal" variant="secondary">
              Batal
            </TautanTombol>
            <Button
              type="button"
              onClick={() => void mulaiImpor()}
              loading={tahap === "impor"}
              disabled={tahap === "impor" || pratinjau.valid === 0}
            >
              {tahap === "impor"
                ? `Mengimport ${pratinjau.valid} soal…`
                : `Import ${pratinjau.valid} soal valid`}
            </Button>
          </div>
        </div>
      ) : null}

      {tahap === "sukses" && hasilImpor ? (
        <Card className="flex flex-col items-center gap-3 py-8 text-center">
          <Badge tone="success">Import selesai</Badge>
          <h2 className="text-lg font-semibold text-foreground">
            {hasilImpor.diimpor} soal berhasil ditambahkan
          </h2>
          <p className="max-w-md text-sm text-neutral-500">
            {hasilImpor.gagal.length > 0
              ? `${hasilImpor.gagal.length} baris gagal dilewati. Perbaiki file lalu unggah ulang bila perlu.`
              : "Semua baris berhasil diimport ke bank soal."}
          </p>
          <div className="mt-1 flex flex-wrap justify-center gap-2">
            <TautanTombol href="/admin/soal">Lihat bank soal</TautanTombol>
            <Button type="button" variant="secondary" onClick={ulangi}>
              Import file lain
            </Button>
          </div>
        </Card>
      ) : null}
    </div>
  );
}
