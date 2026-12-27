import type { Metadata } from "next";
import Link from "next/link";
import { DaftarForm } from "@/components/auth/DaftarForm";
import { InfoLynk } from "@/components/auth/InfoLynk";
import { safeNextPath } from "@/lib/next-path";

// Route ini wajib menunggu sesi/query di server (auth gate) sebelum render.
export const instant = false;

export const metadata: Metadata = {
  title: "Daftar",
};

type Props = {
  searchParams: Promise<{ next?: string }>;
};

export default async function DaftarPage({ searchParams }: Props) {
  const params = await searchParams;
  const next = safeNextPath(params.next);

  return (
    <div className="w-full">
      <h1 className="font-display text-3xl font-bold text-white">
        Daftar Akun
      </h1>
      <p className="mb-4 mt-1 text-brand-100">
        Mulailah mengerjakan tryoutmu!
      </p>

      <InfoLynk />

      <DaftarForm next={next} />

      <p className="mt-6 text-center text-sm text-brand-100">
        Sudah punya akun?{" "}
        <Link
          href={
            next === "/dashboard"
              ? "/login"
              : `/login?next=${encodeURIComponent(next)}`
          }
          className="rounded font-semibold text-amber-300 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
        >
          Masuk
        </Link>
      </p>
    </div>
  );
}
