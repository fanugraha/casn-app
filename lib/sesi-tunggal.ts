import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

export async function klaimSesiTunggal(
  supabase: SupabaseClient<Database>,
): Promise<boolean> {
  const { error } = await supabase.rpc("klaim_sesi_aktif");
  if (error) {
    console.error("Gagal mengklaim sesi aktif");
    return false;
  }

  try {
    await supabase.auth.signOut({ scope: "others" });
  } catch {
    // Guard di database tetap berlaku walau revoke refresh token gagal.
  }
  return true;
}
