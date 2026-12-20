import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { sedangPremium, wajibLogin } from "@/lib/auth";
import { env } from "@/lib/env";
import { MenungguPembayaran } from "@/components/premium/MenungguPembayaran";

export const instant = false;

export const metadata: Metadata = {
  title: "Menunggu Pembayaran",
};

export default async function MenungguPembayaranPage() {
  await connection();
  const profil = await wajibLogin();
  if (sedangPremium(profil)) redirect("/dashboard");

  return (
    <MenungguPembayaran
      userId={profil.id}
      email={profil.email}
      checkoutUrl={env.NEXT_PUBLIC_LYNK_CHECKOUT_URL}
    />
  );
}
