import type { Metadata } from "next";
import Link from "next/link";
import { Card } from "@/components/ui-ext/Card";
import { MasukForm } from "@/components/auth/MasukForm";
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
    <Card className="p-6">
      <h1 className="text-xl font-semibold tracking-tight text-foreground">Masuk</h1>
      <p className="mt-1 text-sm text-neutral-500">
        Lanjutkan latihan tryout kamu.
      </p>

      {params.error ? (
        <p
          role="alert"
          className="mt-4 rounded-control bg-danger-50 px-3 py-2 text-sm text-danger-700"
        >
          Tautan verifikasi tidak valid atau sudah kedaluwarsa. Coba masuk atau daftar ulang.
        </p>
      ) : null}

      <div className="mt-6">
        <MasukForm next={next} />
      </div>

      <p className="mt-6 text-center text-sm text-neutral-500">
        Belum punya akun?{" "}
        <Link
          href={next === "/dashboard" ? "/daftar" : `/daftar?next=${encodeURIComponent(next)}`}
          className="font-medium text-brand-600 hover:text-brand-700"
        >
          Daftar
        </Link>
      </p>
    </Card>
  );
}
