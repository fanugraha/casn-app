import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { env } from "@/lib/env";
import type { Database } from "@/types/database";

const PROTECTED_PREFIXES = [
  "/dashboard",
  "/tryout",
  "/hasil",
  "/pembahasan",
  "/riwayat",
  "/paket-saya",
  "/transaksi",
  "/profil",
  "/menunggu-pembayaran",
  "/admin",
];

const AUTH_PAGES = ["/login", "/daftar"];

function isProtected(pathname: string) {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          for (const { name, value } of cookiesToSet) {
            request.cookies.set(name, value);
          }
          response = NextResponse.next({ request });
          for (const { name, value, options } of cookiesToSet) {
            response.cookies.set(name, value, options);
          }
        },
      },
    },
  );

  // getUser() memvalidasi JWT ke Supabase (bukan sekadar membaca cookie).
  const {
    data: { user: userAwal },
  } = await supabase.auth.getUser();
  let user = userAwal;

  const { pathname, search } = request.nextUrl;

  // Guard 1 akun 1 login: hanya session_id aktif terakhir yang boleh lewat.
  if (user) {
    const { data: sesiValid, error: errorSesi } = await supabase.rpc(
      "cek_sesi_aktif",
    );
    if (errorSesi || sesiValid !== true) {
      if (errorSesi) console.error("Gagal memeriksa sesi aktif");
      try {
        await supabase.auth.signOut({ scope: "local" });
      } catch {
        // Tetap lanjut: cookie akan dibersihkan pada response di bawah.
      }
      user = null;

      if (isProtected(pathname)) {
        const url = request.nextUrl.clone();
        url.pathname = "/login";
        url.search = "";
        url.searchParams.set("error", "sesi-berganti");
        url.searchParams.set("next", pathname + search);
        const redirect = NextResponse.redirect(url);
        for (const cookie of response.cookies.getAll()) {
          redirect.cookies.set(cookie);
        }
        return redirect;
      }
    }
  }

  if (!user && isProtected(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }

  if (user && pathname.startsWith("/admin")) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (profile?.role !== "admin") {
      const url = request.nextUrl.clone();
      url.pathname = "/dashboard";
      url.search = "";
      return NextResponse.redirect(url);
    }
  }

  if (user && AUTH_PAGES.includes(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return response;
}
