import { z } from "zod";

export const namaSchema = z.object({
  nama: z
    .string()
    .trim()
    .min(2, "Nama minimal 2 karakter.")
    .max(80, "Nama maksimal 80 karakter."),
});

export const ubahPasswordSchema = z
  .object({
    current: z.string().min(1, "Password lama wajib diisi."),
    baru: z
      .string()
      .min(8, "Password baru minimal 8 karakter.")
      .max(72, "Password baru maksimal 72 karakter."),
    konfirmasi: z.string().min(8, "Konfirmasi password wajib diisi."),
  })
  .refine((nilai) => nilai.baru === nilai.konfirmasi, {
    path: ["konfirmasi"],
    message: "Konfirmasi password tidak sama.",
  });
