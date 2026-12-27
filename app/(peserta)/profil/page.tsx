import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { sedangPremium, wajibLogin } from "@/lib/auth";
import { formatTanggal } from "@/lib/format";
import { Badge } from "@/components/ui-ext/Badge";
import { Card } from "@/components/ui-ext/Card";
import { FormProfil } from "@/components/profil/FormProfil";

export const instant = false;

export const metadata: Metadata = {
  title: "Profil Saya",
};

export default async function ProfilPage() {
  await connection();
  const profil = await wajibLogin();
  const premium = sedangPremium(profil);

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-5">
      <div className="flex items-center gap-3">
        <span
          aria-hidden
          className="flex size-10 items-center justify-center rounded-full bg-brand-100 text-brand-700"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-5"
          >
            <circle cx="12" cy="8" r="3.5" />
            <path d="M5 20c0-3.6 3.1-6.5 7-6.5s7 2.9 7 6.5" />
          </svg>
        </span>
        <h1 className="font-display text-2xl font-extrabold text-brand-700">
          Profil Saya
        </h1>
      </div>

      <Card className="rounded-2xl border-neutral-200 p-6 shadow-sm ring-1 ring-black/5">
        <div className="mb-5 flex flex-wrap items-center gap-2">
          <span className="text-sm text-neutral-500">Status paket:</span>
          {premium ? (
            <Badge tone="success">
              Paket Lengkap aktif sampai{" "}
              {formatTanggal(profil.premium_sampai ?? "")}
            </Badge>
          ) : (
            <Badge tone="neutral">Gratis</Badge>
          )}
        </div>
        <FormProfil namaAwal={profil.nama ?? ""} email={profil.email} />
      </Card>

      <Card className="flex flex-col gap-3 rounded-2xl border-neutral-200 p-6 shadow-sm ring-1 ring-black/5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-bold text-slate-800">Ubah Password</h2>
          <p className="mt-1 text-xs text-neutral-500">
            Perbarui password akun kamu secara berkala.
          </p>
        </div>
        <Link
          href="/profil/password"
          className="inline-flex h-11 shrink-0 items-center justify-center rounded-control bg-brand-50 px-4 text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
        >
          Ubah Password
        </Link>
      </Card>
    </div>
  );
}
