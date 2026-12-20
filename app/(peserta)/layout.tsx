import Link from "next/link";
import { sedangPremium, wajibLogin } from "@/lib/auth";

// Route ini wajib menunggu sesi/query di server (auth gate) sebelum render.
export const instant = false;
import { keluar } from "@/lib/actions/auth";
import { Badge } from "@/components/ui-ext/Badge";
import { Button } from "@/components/ui-ext/Button";

export default async function PesertaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profil = await wajibLogin();
  const premium = sedangPremium(profil);

  return (
    <div className="flex min-h-full flex-1 flex-col bg-brand-50/30">
      <header className="border-b border-neutral-100 bg-background">
        <div className="mx-auto flex w-full max-w-4xl items-center justify-between gap-3 px-4 py-3">
          <Link
            href="/dashboard"
            className="text-base font-semibold tracking-tight text-brand-700"
          >
            Tryout SKD CPNS
          </Link>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="max-w-[180px] truncate text-sm font-medium text-foreground">
                {profil.nama ?? profil.email}
              </p>
              <p className="max-w-[180px] truncate text-xs text-neutral-500">
                {profil.email}
              </p>
            </div>
            <Badge tone={premium ? "success" : "neutral"}>
              {premium ? "Premium" : "Gratis"}
            </Badge>
            <form action={keluar}>
              <Button type="submit" variant="ghost" size="sm">
                Keluar
              </Button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6">{children}</main>
    </div>
  );
}
