import type { Metadata } from "next";
import Link from "next/link";
import { MasukForm } from "@/components/auth/MasukForm";
import { InfoLynk } from "@/components/auth/InfoLynk";
import { safeNextPath } from "@/lib/next-path";

// Route ini wajib menunggu sesi/query di server (auth gate) sebelum render.
export const instant = false;

export const metadata: Metadata = {
  title: "Masuk",
};

type Props = {
  searchParams: Promise<{ next?: string; error?: string }>;
};

export default async function LoginPage({ searchParams }: Props) {
  const params = await searchParams;
  const next = safeNextPath(params.next);

  return (
    <div className="w-full">
      <h1 className="font-display text-3xl font-bold text-white">
        Selamat Datang Kembali!
      </h1>
      <p className="mb-4 mt-1 text-brand-100">Mulailah mengerjakan tryoutmu!</p>

      <InfoLynk />

      {params.error ? (
        <p
          role="alert"
          className="mb-4 rounded-lg border border-danger-100 bg-danger-50 p-3 text-sm text-danger-700"
        >
          {params.error === "sesi-berganti"
            ? "Akun kamu baru saja masuk di perangkat lain. Demi keamanan, sesi ini sudah diakhiri. Silakan masuk lagi."
            : params.error === "sesi-gagal"
              ? "Login berhasil, tetapi sesi tidak dapat diamankan. Silakan masuk lagi."
              : "Tautan verifikasi tidak valid atau sudah kedaluwarsa. Coba masuk atau daftar ulang."}
        </p>
      ) : null}

      <MasukForm next={next} />

      <p className="mt-6 text-center text-sm text-brand-100">
        Belum punya akun?{" "}
        <Link
          href={
            next === "/dashboard"
              ? "/daftar"
              : `/daftar?next=${encodeURIComponent(next)}`
          }
          className="rounded font-semibold text-amber-300 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
        >
          Daftar
        </Link>
      </p>
    </div>
  );
}
