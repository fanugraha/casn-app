import type { Metadata } from "next";
import Link from "next/link";
import { Card } from "@/components/ui-ext/Card";
import { DaftarForm } from "@/components/auth/DaftarForm";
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
    <Card className="p-6">
      <h1 className="text-xl font-semibold tracking-tight text-foreground">Daftar akun</h1>
      <p className="mt-1 text-sm text-neutral-500">
        Buat akun untuk mulai tryout SKD CPNS.
      </p>

      <div className="mt-6">
        <DaftarForm next={next} />
      </div>

      <p className="mt-6 text-center text-sm text-neutral-500">
        Sudah punya akun?{" "}
        <Link
          href={next === "/dashboard" ? "/login" : `/login?next=${encodeURIComponent(next)}`}
          className="font-medium text-brand-600 hover:text-brand-700"
        >
          Masuk
        </Link>
      </p>
    </Card>
  );
}
