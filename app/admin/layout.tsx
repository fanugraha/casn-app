import Link from "next/link";
import { wajibAdmin } from "@/lib/auth";

// Route ini wajib menunggu sesi/query di server (auth gate) sebelum render.
export const instant = false;

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await wajibAdmin();

  return (
    <div className="flex min-h-full flex-1 flex-col bg-brand-50/30">
      <header className="border-b border-neutral-100 bg-background">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-4">
            <Link href="/admin" className="text-base font-semibold tracking-tight text-brand-700">
              Admin
            </Link>
            <Link href="/dashboard" className="text-sm text-neutral-500 hover:text-foreground">
              Dashboard peserta
            </Link>
          </div>
          <p className="max-w-[200px] truncate text-xs text-neutral-500">{admin.email}</p>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">{children}</main>
    </div>
  );
}
