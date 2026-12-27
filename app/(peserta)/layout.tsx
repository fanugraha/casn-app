import Link from "next/link";
import { sedangPremium, wajibLogin } from "@/lib/auth";
import { NavPeserta } from "@/components/peserta/NavPeserta";
import { MenuProfilPeserta } from "@/components/peserta/MenuProfilPeserta";

// Route ini wajib menunggu sesi/query di server (auth gate) sebelum render.
export const instant = false;

export default async function PesertaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profil = await wajibLogin();
  const premium = sedangPremium(profil);

  return (
    <div className="flex min-h-full flex-1 flex-col bg-neutral-50">
      <header className="relative z-30 bg-brand-600/95 text-white shadow-sm backdrop-blur-md">
        <div className="h-px w-full bg-gradient-to-r from-transparent via-amber-300/40 to-transparent" />
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-3 md:px-6">
          <div className="flex items-center justify-between gap-3">
            <Link
              href="/dashboard"
              className="inline-flex min-h-10 shrink-0 items-center rounded-md font-display text-lg font-extrabold tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/60"
            >
              <span className="text-white">Tryout</span>
              <span className="text-amber-300"> SKD CPNS</span>
            </Link>

            <MenuProfilPeserta
              nama={profil.nama ?? ""}
              email={profil.email}
              premium={premium}
            />
          </div>
          <NavPeserta />
        </div>
      </header>

      <main
        id="konten-utama"
        tabIndex={-1}
        className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 outline-none md:px-6"
      >
        {children}
      </main>
    </div>
  );
}
