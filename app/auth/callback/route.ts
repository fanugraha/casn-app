import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { safeNextPath } from "@/lib/next-path";
import { klaimSesiTunggal } from "@/lib/sesi-tunggal";

const OTP_TYPES: EmailOtpType[] = [
  "signup",
  "invite",
  "magiclink",
  "recovery",
  "email_change",
  "email",
];

function keHalamanGagal(origin: string) {
  return NextResponse.redirect(new URL("/login?error=tautan-tidak-valid", origin));
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const next = safeNextPath(searchParams.get("next"));

  if (searchParams.get("error") || searchParams.get("error_description")) {
    return keHalamanGagal(origin);
  }

  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const tipe = searchParams.get("type");
  const supabase = await createClient();

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      if (await klaimSesiTunggal(supabase)) {
        return NextResponse.redirect(new URL(next, origin));
      }
      try {
        await supabase.auth.signOut({ scope: "local" });
      } catch {
        // Abaikan; login dianggap gagal.
      }
      return NextResponse.redirect(new URL("/login?error=sesi-gagal", origin));
    }
    return keHalamanGagal(origin);
  }

  if (tokenHash && tipe && OTP_TYPES.includes(tipe as EmailOtpType)) {
    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type: tipe as EmailOtpType,
    });
    if (!error) {
      if (await klaimSesiTunggal(supabase)) {
        return NextResponse.redirect(new URL(next, origin));
      }
      try {
        await supabase.auth.signOut({ scope: "local" });
      } catch {
        // Abaikan; login dianggap gagal.
      }
      return NextResponse.redirect(new URL("/login?error=sesi-gagal", origin));
    }
    return keHalamanGagal(origin);
  }

  return keHalamanGagal(origin);
}
