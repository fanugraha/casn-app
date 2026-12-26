import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { wajibLogin } from "@/lib/auth";
import { Card } from "@/components/ui-ext/Card";
import { FormUbahPassword } from "@/components/profil/FormUbahPassword";

export const instant = false;

export const metadata: Metadata = {
  title: "Ubah Password",
};

export default async function UbahPasswordPage() {
  await connection();
  await wajibLogin();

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
            <circle cx="8" cy="15" r="4" />
            <path d="m11 12 9-9 2 2-2 2 1.5 1.5-2 2L17 9l-2 2" />
          </svg>
        </span>
        <h1 className="font-display text-2xl font-extrabold text-brand-700">
          Ubah Password
        </h1>
      </div>

      <Card className="rounded-2xl border-neutral-200 p-6 shadow-sm ring-1 ring-black/5">
        <FormUbahPassword />
      </Card>

      <Link
        href="/profil"
        className="inline-flex min-h-11 items-center gap-1.5 self-start rounded-control px-1 text-sm font-medium text-neutral-600 transition-colors hover:text-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
      >
        ← Kembali ke profil
      </Link>
    </div>
  );
}
