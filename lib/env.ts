import { z } from "zod";

const envSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  NEXT_PUBLIC_LYNK_CHECKOUT_URL: z.url(),
  NEXT_PUBLIC_LYNK_CHECKOUT_URL_SATUAN: z.preprocess(
    (nilai) =>
      typeof nilai === "string" && nilai.trim() === "" ? undefined : nilai,
    z.url().optional(),
  ),
});

export type Env = z.infer<typeof envSchema>;

function parseEnv(): Env {
  const result = envSchema.safeParse({
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    NEXT_PUBLIC_LYNK_CHECKOUT_URL:
      process.env.NEXT_PUBLIC_LYNK_CHECKOUT_URL,
    NEXT_PUBLIC_LYNK_CHECKOUT_URL_SATUAN:
      process.env.NEXT_PUBLIC_LYNK_CHECKOUT_URL_SATUAN,
  });

  if (!result.success) {
    const missing = result.error.issues
      .map((issue) => issue.path.join("."))
      .join(", ");
    throw new Error(`Environment tidak valid atau kosong: ${missing}`);
  }

  return result.data;
}

export const env = parseEnv();
