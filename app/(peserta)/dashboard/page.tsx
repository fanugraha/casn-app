import type { Metadata } from "next";
import { sedangPremium, wajibLogin } from "@/lib/auth";

// Route ini wajib menunggu sesi/query di server (auth gate) sebelum render.
export const instant = false;
import { Card } from "@/components/ui-ext/Card";
import { Badge } from "@/components/ui-ext/Badge";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default async function DashboardPage() {
  const profil = await wajibLogin();
  const premium = sedangPremium(profil);

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Halo, {profil.nama ?? "Peserta"}!
        </h1>
        <p className="mt-1 text-sm text-neutral-500">
          Selamat datang di ruang latihan tryout SKD CPNS.
        </p>
      </div>

      <Card className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-semibold text-foreground">Status akun</h2>
          <Badge tone={premium ? "success" : "neutral"}>
            {premium ? "Premium" : "Gratis"}
          </Badge>
        </div>
        <p className="text-sm text-neutral-500">
          {premium
            ? "Paket Lengkap kamu aktif. Semua tryout dan pembahasan terbuka."
            : "Kamu bisa mencoba 1 tryout gratis. Paket Lengkap tersedia di menu pembayaran (Fase 3)."}
        </p>
      </Card>

      <Card className="text-sm text-neutral-500">
        Daftar tryout dan simulasi CAT hadir di Fase 2.
      </Card>
    </div>
  );
}
