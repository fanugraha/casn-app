"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { rpcMulaiTryout } from "@/lib/rpc";
import { uuidSchema } from "@/lib/validation/cat";

export type MulaiState = { error?: string } | undefined;

export async function mulaiTryout(
  _prev: MulaiState,
  formData: FormData,
): Promise<MulaiState> {
  const parsed = uuidSchema.safeParse(formData.get("tryoutId"));
  if (!parsed.success) return { error: "Tryout tidak valid." };

  const supabase = await createClient();
  const hasil = await rpcMulaiTryout(supabase, parsed.data);
  if (!hasil.ok) {
    if (hasil.kode === "SESI_BERGANTI" || hasil.kode === "HARUS_LOGIN") {
      redirect("/login?error=sesi-berganti");
    }
    return { error: hasil.pesan };
  }

  redirect(`/tryout/${hasil.data}`);
}
