"use server";

import { revalidatePath } from "next/cache";
import { wajibAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { Supabase } from "@/lib/rpc";
import { parseCsv } from "@/lib/csv";
import {
  importRowSchema,
  soalInputSchema,
  type ImportRow,
} from "@/lib/validation/admin";

export type HasilSimpanSoal =
  | { ok: true; pesan: string; id: string }
  | { ok: false; pesan: string; konflik?: boolean };

export type BarisGagalImport = { baris: number; alasan: string };

export type HasilPratinjauImport =
  | {
      ok: true;
      total: number;
      valid: number;
      gagal: BarisGagalImport[];
      contohValid: {
        baris: number;
        kategori: string;
        subTopik: string;
        pertanyaan: string;
      }[];
    }
  | { ok: false; pesan: string };

export type HasilImporSoal =
  | {
      ok: true;
      total: number;
      diimpor: number;
      gagal: BarisGagalImport[];
    }
  | { ok: false; pesan: string };

const KOLOM_WAJIB = [
  "kategori",
  "pertanyaan",
  "opsi_a",
  "nilai_a",
  "opsi_b",
  "nilai_b",
  "opsi_c",
  "nilai_c",
  "opsi_d",
  "nilai_d",
  "opsi_e",
  "nilai_e",
];

function normalkanPertanyaan(teks: string): string {
  return teks.trim().toLowerCase().replace(/\s+/g, " ");
}

function pesanPertama(error: { issues: { message: string }[] }): string {
  return error.issues[0]?.message ?? "Data tidak valid.";
}

async function kodeBerikutnya(
  supabase: Supabase,
  kategori: "twk" | "tiu" | "tkp",
): Promise<string> {
  const prefix = kategori.toUpperCase();
  const { data, error } = await supabase
    .from("soal")
    .select("kode")
    .ilike("kode", `${prefix}-%`)
    .order("kode", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw new Error("Gagal membuat kode soal.");
  const nomorTerakhir = data?.kode
    ? Number(data.kode.split("-")[1] ?? 0)
    : 0;
  const nomor = Number.isFinite(nomorTerakhir) ? nomorTerakhir + 1 : 1;
  return `${prefix}-${String(nomor).padStart(4, "0")}`;
}

export async function simpanSoal(input: unknown): Promise<HasilSimpanSoal> {
  await wajibAdmin();
  const parsed = soalInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, pesan: pesanPertama(parsed.error) };
  }
  const data = parsed.data;
  const supabase = await createClient();
  const sekarang = new Date().toISOString();

  const isiSoal = {
    kategori: data.kategori,
    sub_topik: data.subTopik || null,
    pertanyaan: data.pertanyaan,
    gambar_url: data.gambarUrl || null,
    pembahasan: data.pembahasan || null,
    level: data.level,
    status: data.status,
    aktif: data.status === "siap",
    updated_at: sekarang,
  };

  let idSoal: string;

  if (!data.id) {
    let kode: string;
    try {
      kode = await kodeBerikutnya(supabase, data.kategori);
    } catch (error) {
      return {
        ok: false,
        pesan: error instanceof Error ? error.message : "Gagal membuat kode soal.",
      };
    }
    const { data: baru, error } = await supabase
      .from("soal")
      .insert({ ...isiSoal, kode })
      .select("id")
      .single();
    if (error || !baru) {
      return { ok: false, pesan: "Gagal menyimpan soal. Coba lagi." };
    }
    idSoal = baru.id;
  } else {
    const { data: terubah, error } = await supabase
      .from("soal")
      .update(isiSoal)
      .eq("id", data.id)
      .eq("updated_at", data.updatedAt ?? "")
      .select("id")
      .maybeSingle();

    if (error) {
      return { ok: false, pesan: "Gagal menyimpan perubahan soal." };
    }
    if (!terubah) {
      const { data: ada } = await supabase
        .from("soal")
        .select("id")
        .eq("id", data.id)
        .maybeSingle();
      if (!ada) return { ok: false, pesan: "Soal tidak ditemukan." };
      return {
        ok: false,
        konflik: true,
        pesan:
          "Soal sudah diubah admin lain. Muat ulang halaman lalu simpan lagi.",
      };
    }
    idSoal = terubah.id;
  }

  const opsiRows = data.opsi.map((opsi) => ({
    soal_id: idSoal,
    label: opsi.label,
    teks: opsi.teks,
    nilai: opsi.nilai,
    gambar_url: opsi.gambarUrl || null,
  }));

  const { error: opsiError } = await supabase
    .from("opsi_soal")
    .upsert(opsiRows, { onConflict: "soal_id,label" });

  if (opsiError) {
    return { ok: false, pesan: "Gagal menyimpan opsi jawaban." };
  }

  revalidatePath("/admin/soal");
  revalidatePath(`/admin/soal/${idSoal}`);
  return { ok: true, pesan: "Soal berhasil disimpan.", id: idSoal };
}

async function analisisImport(
  supabase: Supabase,
  isi: string,
): Promise<
  | {
      ok: true;
      total: number;
      valid: { baris: number; data: ImportRow }[];
      gagal: BarisGagalImport[];
    }
  | { ok: false; pesan: string }
> {
  if (!isi.trim()) return { ok: false, pesan: "File kosong." };
  if (isi.length > 2_000_000) {
    return { ok: false, pesan: "Ukuran file terlalu besar (maks ±2 MB)." };
  }

  const { header, baris } = parseCsv(isi);
  if (baris.length === 0) {
    return { ok: false, pesan: "File tidak memiliki baris soal." };
  }
  const kolomHilang = KOLOM_WAJIB.filter((kolom) => !header.includes(kolom));
  if (kolomHilang.length > 0) {
    return {
      ok: false,
      pesan: `Kolom wajib tidak ditemukan: ${kolomHilang.join(", ")}.`,
    };
  }

  const { data: soalAda, error } = await supabase
    .from("soal")
    .select("pertanyaan");
  if (error) return { ok: false, pesan: "Gagal memeriksa duplikat soal." };

  const terpakai = new Set(
    (soalAda ?? []).map((item) => normalkanPertanyaan(item.pertanyaan)),
  );

  const valid: { baris: number; data: ImportRow }[] = [];
  const gagal: BarisGagalImport[] = [];

  for (const item of baris) {
    const parsed = importRowSchema.safeParse(item.nilai);
    if (!parsed.success) {
      gagal.push({ baris: item.nomor, alasan: pesanPertama(parsed.error) });
      continue;
    }
    const kunci = normalkanPertanyaan(parsed.data.pertanyaan);
    if (terpakai.has(kunci)) {
      gagal.push({
        baris: item.nomor,
        alasan: "Soal identik sudah ada di bank soal.",
      });
      continue;
    }
    terpakai.add(kunci);
    valid.push({ baris: item.nomor, data: parsed.data });
  }

  return { ok: true, total: baris.length, valid, gagal };
}

export async function pratinjauImportCsv(
  isi: string,
): Promise<HasilPratinjauImport> {
  await wajibAdmin();
  const supabase = await createClient();
  const hasil = await analisisImport(supabase, isi);
  if (!hasil.ok) return hasil;

  return {
    ok: true,
    total: hasil.total,
    valid: hasil.valid.length,
    gagal: hasil.gagal,
    contohValid: hasil.valid.slice(0, 5).map((item) => ({
      baris: item.baris,
      kategori: item.data.kategori,
      subTopik: item.data.sub_topik,
      pertanyaan: item.data.pertanyaan,
    })),
  };
}

export async function imporSoalCsv(isi: string): Promise<HasilImporSoal> {
  await wajibAdmin();
  const supabase = await createClient();
  const hasil = await analisisImport(supabase, isi);
  if (!hasil.ok) return hasil;
  if (hasil.valid.length === 0) {
    return { ok: false, pesan: "Tidak ada baris valid untuk diimport." };
  }

  const { data: kodeAda, error: kodeError } = await supabase
    .from("soal")
    .select("kode");
  if (kodeError) return { ok: false, pesan: "Gagal menyiapkan kode soal." };

  const nomorTerakhir: Record<string, number> = {};
  for (const item of kodeAda ?? []) {
    const [prefix, angka] = item.kode.split("-");
    if (!prefix || !angka) continue;
    const nomor = Number(angka);
    if (Number.isFinite(nomor)) {
      nomorTerakhir[prefix] = Math.max(nomorTerakhir[prefix] ?? 0, nomor);
    }
  }

  const sekarang = new Date().toISOString();
  const soalRows = hasil.valid.map(({ data }) => {
    const prefix = data.kategori.toUpperCase();
    const nomor = (nomorTerakhir[prefix] ?? 0) + 1;
    nomorTerakhir[prefix] = nomor;
    return {
      kode: `${prefix}-${String(nomor).padStart(4, "0")}`,
      kategori: data.kategori,
      sub_topik: data.sub_topik || null,
      pertanyaan: data.pertanyaan,
      gambar_url: null,
      pembahasan: data.pembahasan || null,
      level: data.level,
      status: "siap" as const,
      aktif: true,
      sumber: data.sumber || null,
      updated_at: sekarang,
    };
  });

  const { data: tersimpan, error: soalError } = await supabase
    .from("soal")
    .insert(soalRows)
    .select("id, kode");
  if (soalError || !tersimpan) {
    return { ok: false, pesan: "Gagal menyimpan soal yang diimport." };
  }

  const idPerKode = new Map(tersimpan.map((item) => [item.kode, item.id]));
  const opsiFinal = hasil.valid.flatMap(({ data }, indeks) => {
    const soalId = idPerKode.get(soalRows[indeks].kode);
    if (!soalId) return [];
    return [
      { soal_id: soalId, label: "A" as const, teks: data.opsi_a, nilai: data.nilai_a, gambar_url: null },
      { soal_id: soalId, label: "B" as const, teks: data.opsi_b, nilai: data.nilai_b, gambar_url: null },
      { soal_id: soalId, label: "C" as const, teks: data.opsi_c, nilai: data.nilai_c, gambar_url: null },
      { soal_id: soalId, label: "D" as const, teks: data.opsi_d, nilai: data.nilai_d, gambar_url: null },
      { soal_id: soalId, label: "E" as const, teks: data.opsi_e, nilai: data.nilai_e, gambar_url: null },
    ];
  });

  const { error: opsiError } = await supabase.from("opsi_soal").insert(opsiFinal);
  if (opsiError) {
    await supabase
      .from("soal")
      .delete()
      .in(
        "id",
        tersimpan.map((item) => item.id),
      );
    return { ok: false, pesan: "Gagal menyimpan opsi soal import." };
  }

  revalidatePath("/admin/soal");
  return {
    ok: true,
    total: hasil.total,
    diimpor: tersimpan.length,
    gagal: hasil.gagal,
  };
}
