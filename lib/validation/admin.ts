import { z } from "zod";

export const kategoriSchema = z.enum(["twk", "tiu", "tkp"]);
export const levelSchema = z.enum(["mudah", "sedang", "sulit"]);
export const statusSoalSchema = z.enum(["draf", "review", "siap", "arsip"]);
export const labelOpsiSchema = z.enum(["A", "B", "C", "D", "E"]);

export const opsiInputSchema = z.object({
  label: labelOpsiSchema,
  teks: z.string().trim().max(1000),
  nilai: z.number().int().min(0).max(5),
  gambarUrl: z.string().trim().max(500).optional().default(""),
});

function aturanNilaiOpsi(
  kategori: "twk" | "tiu" | "tkp",
  opsi: { label: string; nilai: number }[],
): string | null {
  const labels = opsi.map((item) => item.label);
  if (new Set(labels).size !== 5) {
    return "Opsi harus berlabel A–E tanpa duplikat.";
  }
  if (kategori === "tkp") {
    if (opsi.some((item) => item.nilai < 1 || item.nilai > 5)) {
      return "Untuk TKP, semua opsi harus bernilai 1–5.";
    }
    return null;
  }
  const nilaiBenar = opsi.filter((item) => item.nilai === 5).length;
  if (
    nilaiBenar !== 1 ||
    opsi.some((item) => item.nilai !== 0 && item.nilai !== 5)
  ) {
    return "Untuk TWK/TIU, tepat satu opsi bernilai 5 dan sisanya 0.";
  }
  return null;
}

const urlGambarSchema = z
  .string()
  .trim()
  .max(500)
  .refine(
    (nilai) =>
      nilai === "" ||
      /^https?:\/\//i.test(nilai) ||
      /^soal\/[A-Za-z0-9][A-Za-z0-9/_.-]*$/.test(nilai),
    "Gambar harus berupa unggahan Storage soal/ atau URL http/https.",
  );

export const soalInputSchema = z
  .object({
    id: z.uuid().optional(),
    kategori: kategoriSchema,
    level: levelSchema,
    status: statusSoalSchema,
    subTopik: z.string().trim().max(120),
    pertanyaan: z.string().trim().max(5000),
    gambarUrl: urlGambarSchema,
    pembahasan: z.string().trim().max(10000),
    updatedAt: z.string().optional(),
    opsi: z.array(opsiInputSchema).length(5),
  })
  .superRefine((nilai, ctx) => {
    if (nilai.pertanyaan.length === 0 && nilai.gambarUrl.length === 0) {
      ctx.addIssue({
        code: "custom",
        path: ["pertanyaan"],
        message: "Pertanyaan atau gambar soal wajib diisi.",
      });
    }

    const pesan = aturanNilaiOpsi(nilai.kategori, nilai.opsi);
    if (pesan) {
      ctx.addIssue({
        code: "custom",
        path: ["opsi"],
        message: pesan,
      });
    }

    for (const [indeks, opsi] of nilai.opsi.entries()) {
      const teks = opsi.teks.trim();
      const gambar = opsi.gambarUrl.trim();
      if (gambar !== "" && !urlGambarSchema.safeParse(gambar).success) {
        ctx.addIssue({
          code: "custom",
          path: ["opsi", indeks, "gambarUrl"],
          message: `Gambar opsi ${opsi.label} tidak valid.`,
        });
      }
      if (teks.length === 0 && gambar.length === 0) {
        ctx.addIssue({
          code: "custom",
          path: ["opsi", indeks, "teks"],
          message: `Opsi ${opsi.label} wajib berisi teks atau gambar.`,
        });
      }
    }
  });

export type SoalInput = z.infer<typeof soalInputSchema>;

const nilaiCsvSchema = z
  .string()
  .trim()
  .regex(/^\d+$/, "Nilai opsi harus angka bulat 0–5.")
  .transform((nilai) => Number(nilai))
  .refine((nilai) => nilai >= 0 && nilai <= 5, "Nilai opsi harus 0–5.");

const teksKecil = (nilai: unknown) =>
  typeof nilai === "string" ? nilai.trim().toLowerCase() : nilai;

export const importRowSchema = z
  .object({
    kategori: z.preprocess(teksKecil, kategoriSchema),
    sub_topik: z.string().trim().max(120).default(""),
    level: z.preprocess(
      (nilai) =>
        typeof nilai === "string" && nilai.trim() === ""
          ? undefined
          : teksKecil(nilai),
      levelSchema.optional().default("sedang"),
    ),
    pertanyaan: z.string().trim().min(5, "Pertanyaan minimal 5 karakter.").max(5000),
    opsi_a: z.string().trim().min(1, "Opsi A wajib diisi.").max(1000),
    nilai_a: nilaiCsvSchema,
    opsi_b: z.string().trim().min(1, "Opsi B wajib diisi.").max(1000),
    nilai_b: nilaiCsvSchema,
    opsi_c: z.string().trim().min(1, "Opsi C wajib diisi.").max(1000),
    nilai_c: nilaiCsvSchema,
    opsi_d: z.string().trim().min(1, "Opsi D wajib diisi.").max(1000),
    nilai_d: nilaiCsvSchema,
    opsi_e: z.string().trim().min(1, "Opsi E wajib diisi.").max(1000),
    nilai_e: nilaiCsvSchema,
    pembahasan: z.string().trim().max(10000).default(""),
    sumber: z.string().trim().max(300).default(""),
  })
  .superRefine((nilai, ctx) => {
    const opsi = [
      { label: "A", nilai: nilai.nilai_a },
      { label: "B", nilai: nilai.nilai_b },
      { label: "C", nilai: nilai.nilai_c },
      { label: "D", nilai: nilai.nilai_d },
      { label: "E", nilai: nilai.nilai_e },
    ];
    const pesan = aturanNilaiOpsi(nilai.kategori, opsi);
    if (pesan) {
      ctx.addIssue({ code: "custom", path: [], message: pesan });
    }
  });

export type ImportRow = z.infer<typeof importRowSchema>;

export const pengaturanInputSchema = z
  .object({
    ambangTwk: z.number().int().min(0).max(1000),
    ambangTiu: z.number().int().min(0).max(1000),
    ambangTkp: z.number().int().min(0).max(1000),
    hargaPaket: z.number().finite().nonnegative(),
    hargaEceran: z.number().finite().nonnegative(),
    premiumBerlakuSampai: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Tanggal harus berformat YYYY-MM-DD.")
      .refine(
        (nilai) =>
          Number.isFinite(new Date(`${nilai}T23:59:59+07:00`).getTime()),
        "Tanggal tidak valid.",
      ),
    updatedAt: z.string().min(1),
  })
  .refine((nilai) => nilai.hargaEceran < nilai.hargaPaket, {
    message: "Harga Eceran harus lebih murah dari harga Paket Lengkap.",
    path: ["hargaEceran"],
  });

export type PengaturanInput = z.infer<typeof pengaturanInputSchema>;

export const tryoutBaruSchema = z.object({
  judul: z.string().trim().min(3, "Judul tryout minimal 3 karakter.").max(150),
  deskripsi: z.string().trim().max(500),
  durasiMenit: z
    .number()
    .int("Durasi harus bilangan bulat.")
    .min(1, "Durasi minimal 1 menit.")
    .max(300, "Durasi maksimal 300 menit."),
  gratis: z.boolean(),
});

export const tryoutSusunanSchema = z.object({
  tryoutId: z.uuid(),
  aktif: z.boolean(),
  updatedAt: z.string().min(1),
  soalIds: z.array(z.uuid()).max(200),
});
