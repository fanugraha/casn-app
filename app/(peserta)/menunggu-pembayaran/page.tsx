import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { sedangPremium, wajibLogin } from "@/lib/auth";
import { env } from "@/lib/env";
import { uuidSchema } from "@/lib/validation/cat";
import { MenungguPembayaran } from "@/components/premium/MenungguPembayaran";

export const instant = false;

export const metadata: Metadata = {
  title: "Menunggu Pembayaran",
};

type Props = {
  searchParams: Promise<{ jenis?: string; judul?: string; tryout?: string }>;
};

export default async function MenungguPembayaranPage({ searchParams }: Props) {
  const params = await searchParams;
  await connection();
  const profil = await wajibLogin();
  if (sedangPremium(profil)) redirect("/dashboard");

  const eceran = params.jenis === "satuan" || params.jenis === "eceran";
  const tryoutParsed = uuidSchema.safeParse(params.tryout);
  const tryoutId = eceran && tryoutParsed.success ? tryoutParsed.data : undefined;
  const namaPaket =
    eceran &&
    typeof params.judul === "string" &&
    params.judul.trim().length > 0
      ? params.judul.trim().slice(0, 120)
      : undefined;

  return (
    <MenungguPembayaran
      userId={profil.id}
      email={profil.email}
      checkoutUrl={
        eceran
          ? (env.NEXT_PUBLIC_LYNK_CHECKOUT_URL_SATUAN ?? "")
          : env.NEXT_PUBLIC_LYNK_CHECKOUT_URL
      }
      namaPaket={namaPaket}
      tryoutId={tryoutId}
    />
  );
}
