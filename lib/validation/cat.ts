import { z } from "zod";

export const uuidSchema = z.uuid();

export const simpanJawabanSchema = z.object({
  sesiId: uuidSchema,
  soalId: uuidSchema,
  opsiId: uuidSchema.nullable(),
  ragu: z.boolean(),
});

export const opsiSesiSchema = z.object({
  id: uuidSchema,
  label: z.string().min(1).max(1),
  teks: z.string(),
  gambar_url: z.string().nullable().optional(),
});

export const soalSesiSchema = z.object({
  nomor: z.number().int().positive(),
  soal_id: uuidSchema,
  kategori: z.enum(["twk", "tiu", "tkp"]),
  pertanyaan: z.string(),
  gambar_url: z.string().nullable().optional(),
  opsi: z.array(opsiSesiSchema),
  opsi_dipilih: uuidSchema.nullable().optional(),
  ragu: z.boolean(),
});

export const daftarSoalSesiSchema = z.array(soalSesiSchema);

export const ambangBatasSchema = z.object({
  twk: z.number().int(),
  tiu: z.number().int(),
  tkp: z.number().int(),
});

export const hasilTryoutSchema = z.object({
  skor_twk: z.number().int(),
  skor_tiu: z.number().int(),
  skor_tkp: z.number().int(),
  skor_total: z.number().int(),
  lulus: z.boolean(),
  ambang_batas: ambangBatasSchema,
});

export const opsiPembahasanSchema = z.object({
  id: uuidSchema,
  label: z.string().min(1).max(1),
  teks: z.string(),
  gambar_url: z.string().nullable().optional(),
  nilai: z.number().int().min(0).max(5),
});

export const soalPembahasanSchema = z.object({
  nomor: z.number().int().positive(),
  kategori: z.enum(["twk", "tiu", "tkp"]),
  pertanyaan: z.string(),
  gambar_url: z.string().nullable().optional(),
  opsi: z.array(opsiPembahasanSchema),
  opsi_dipilih: uuidSchema.nullable(),
  pembahasan: z.string().nullable(),
});

export const daftarPembahasanSchema = z.array(soalPembahasanSchema);

export type OpsiSoal = z.infer<typeof opsiSesiSchema>;
export type SoalSesi = z.infer<typeof soalSesiSchema>;
export type OpsiPembahasan = z.infer<typeof opsiPembahasanSchema>;
export type SoalPembahasan = z.infer<typeof soalPembahasanSchema>;
export type AmbangBatas = z.infer<typeof ambangBatasSchema>;
export type HasilTryout = z.infer<typeof hasilTryoutSchema>;
export type SimpanJawabanInput = z.infer<typeof simpanJawabanSchema>;
