import Link from "next/link";
import { ambilProfil } from "@/lib/auth";

const MENU = [
  { href: "/#fitur", label: "Fitur" },
  { href: "/#alur", label: "Alur" },
  { href: "/#harga", label: "Harga" },
  { href: "/#faq", label: "FAQ" },
];

export function SitusHeader({
  sudahMasuk = false,
  admin = false,
}: {
  sudahMasuk?: boolean;
  admin?: boolean;
}) {
  return (
    <header className="sticky top-0 z-40 bg-brand-600/95 text-white shadow-sm backdrop-blur-md">
      <div className="h-px w-full bg-gradient-to-r from-transparent via-amber-300/40 to-transparent" />
      <div className="mx-auto w-full max-w-6xl px-4 md:px-6">
        <div className="flex h-16 items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex min-h-10 shrink-0 items-center rounded-md font-display text-lg font-extrabold tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/60"
          >
            <span className="text-white">Tryout</span>
            <span className="text-amber-300"> SKD CPNS</span>
          </Link>

          <nav
            aria-label="Navigasi utama"
            className="hidden items-center gap-5 text-sm font-medium md:flex"
          >
            {MENU.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex h-10 items-center rounded-md px-1 text-white/75 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            {sudahMasuk ? (
              <Link
                href={admin ? "/admin" : "/dashboard"}
                className="inline-flex h-10 items-center rounded-xl bg-amber-400 px-4 text-sm font-bold text-brand-900 transition hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                {admin ? "Panel Admin" : "Dashboard"}
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="inline-flex h-10 items-center rounded-lg bg-white/10 px-4 text-sm font-semibold text-white transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
                >
                  Masuk
                </Link>
                <Link
                  href="/daftar"
                  className="inline-flex h-10 items-center rounded-xl bg-amber-400 px-4 text-sm font-bold text-brand-900 transition hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  Daftar
                </Link>
              </>
            )}
          </div>
        </div>

        <nav
          aria-label="Navigasi bagian halaman"
          className="flex items-center gap-1 overflow-x-auto pb-2 md:hidden"
        >
          {MENU.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="inline-flex h-10 shrink-0 items-center rounded-full px-3 text-xs font-medium text-white/75 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

export async function SitusHeaderSesi() {
  const profil = await ambilProfil();
  return (
    <SitusHeader
      sudahMasuk={Boolean(profil)}
      admin={profil?.role === "admin"}
    />
  );
}
