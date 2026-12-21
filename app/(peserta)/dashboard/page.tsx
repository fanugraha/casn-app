import type { Metadata } from "next";
import { Suspense } from "react";
import { sedangPremium, wajibLogin } from "@/lib/auth";
import { env } from "@/lib/env";
import { DaftarTryout } from "@/components/dashboard/DaftarTryout";
import { DaftarTryoutSkeleton } from "@/components/dashboard/DaftarTryoutSkeleton";
import {
  KartuPaketLengkap,
  KartuPaketLengkapSkeleton,
} from "@/components/premium/KartuPaketLengkap";

export const instant = false;

export const metadata: Metadata = {
  title: "Dashboard",
};

export default async function DashboardPage() {
  const profil = await wajibLogin();
  const premium = sedangPremium(profil);

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-800 sm:text-3xl">
          Halo, {profil.nama ?? "Peserta"}!
        </h1>
        <p className="mt-1 text-sm text-neutral-600">
          {premium
            ? "Paket Lengkap kamu aktif. Pilih tryout yang mau dikerjakan."
            : "Kamu bisa mencoba 1 tryout gratis. Pilih paket di bawah untuk mulai."}
        </p>
      </div>

      <section className="flex flex-col gap-3">
        <div>
          <h2 className="font-display text-lg font-extrabold tracking-tight text-slate-800">
            Paket Pilihan
          </h2>
          <p className="mt-0.5 text-sm text-neutral-600">
            Pilih paket tryout yang ingin kamu kerjakan.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {!premium ? (
            <Suspense fallback={<KartuPaketLengkapSkeleton />}>
              <KartuPaketLengkap
                email={profil.email}
                checkoutUrl={env.NEXT_PUBLIC_LYNK_CHECKOUT_URL}
              />
            </Suspense>
          ) : null}

          <Suspense fallback={<DaftarTryoutSkeleton />}>
            <DaftarTryout
              userId={profil.id}
              premium={premium}
              email={profil.email}
              checkoutUrlEceran={env.NEXT_PUBLIC_LYNK_CHECKOUT_URL_SATUAN ?? ""}
            />
          </Suspense>
        </div>
      </section>
    </div>
  );
}
