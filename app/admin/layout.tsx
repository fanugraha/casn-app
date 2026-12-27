import Link from "next/link";
import { wajibAdmin } from "@/lib/auth";
import { keluar } from "@/lib/actions/auth";
import { Button } from "@/components/ui-ext/Button";
import { AdminNav } from "@/components/admin/AdminNav";

// Route ini wajib menunggu sesi/query di server (auth gate) sebelum render.
export const instant = false;

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await wajibAdmin();

  return (
    <div className="flex min-h-full flex-1 flex-col bg-neutral-50">
      <header className="sticky top-0 z-40 bg-brand-600/95 text-white shadow-sm backdrop-blur-md">
        <div className="h-px w-full bg-gradient-to-r from-transparent via-amber-300/40 to-transparent" />
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-3 md:px-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-4">
              <Link
                href="/admin"
                className="inline-flex min-h-10 shrink-0 items-center rounded-md font-display text-lg font-extrabold tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/60"
              >
                <span className="text-white">Panel</span>
                <span className="text-amber-300"> Admin</span>
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex min-h-10 items-center truncate rounded-md text-sm text-white/70 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
              >
                Dashboard peserta
              </Link>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <p className="hidden max-w-[200px] truncate text-xs text-white/60 sm:block">
                {admin.email}
              </p>
              <form action={keluar}>
                <Button
                  type="submit"
                  variant="glass"
                  size="md"
                  className="rounded-lg"
                >
                  Keluar
                </Button>
              </form>
            </div>
          </div>
          <AdminNav />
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
