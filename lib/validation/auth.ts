import { z } from "zod";

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email({ message: "Format email tidak valid" }));

export const masukSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password wajib diisi").max(72, "Password terlalu panjang"),
});

export const daftarSchema = z.object({
  nama: z
    .string()
    .trim()
    .min(2, "Nama minimal 2 huruf")
    .max(80, "Nama maksimal 80 huruf"),
  email: emailSchema,
  password: z
    .string()
    .min(8, "Password minimal 8 karakter")
    .max(72, "Password maksimal 72 karakter"),
});

export type MasukInput = z.infer<typeof masukSchema>;
export type DaftarInput = z.infer<typeof daftarSchema>;
