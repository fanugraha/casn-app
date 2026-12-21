import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { sedangPremium, wajibLogin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { apakahPremium } from "@/lib/premium";
import { formatTanggal } from "@/lib/format";
import { Badge } from "@/components/ui-ext/Badge";
import { Card } from "@/components/ui-ext/Card";

export const instant = false;

export const metadata: Metadata = {
  title: "Paket Saya",
};

export default async function PaketSayaPage() {
  await connection();
  const profil = await wajibLogin();
  const premium = sedangPremium(profil);
  const supabase = await createClient();

  const { data: aksesRows, error: aksesError } = await supabase
    .from("akses_eceran")
    .select("tryout_id, berlaku_sampai")
    .eq("user_id", profil.id)
    .order("created_at", { ascending: false });
  if (aksesError) throw new Error("Gagal memuat paket 1 tryout.");

  const eceranAktif = (aksesRows ?? []).filter((item) =>
    apakahPremium(item.berlaku_sampai),
  );
  const idTryout = Array.from(new Set(eceranAktif.map((item) => item.tryout_id)));
  const { data: tryoutRows, error: tryoutError } = idTryout.length
    ? await supabase.from("tryout").select("id, judul").in("id", idTryout)
    : { data: [], error: null };
  if (tryoutError) throw new Error("Gagal memuat tryout paket 1 tryout.");

  const judulTryout = new Map(
    (tryoutRows ?? []).map((item) => [item.id, item.judul]),
  );

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-slate-800 sm:text-3xl">
          Paket Belajar Saya
        </h1>
        <p className="mt-1 text-sm text-neutral-600">
          Lihat paket yang sedang aktif di akunmu.
        </p>
      </div>

      {premium ? (
        <Card className="flex flex-col gap-5 rounded-2xl border-brand-100 bg-gradient-to-br from-brand-50 to-orange-50 p-6 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <Badge tone="success">Aktif</Badge>
              <h2 className="mt-2 font-display text-xl font-extrabold text-brand-700">
                Paket Lengkap
              </h2>
              <p className="mt-1 text-sm text-neutral-600">
                Aktif sampai {formatTanggal(profil.premium_sampai ?? "")}
              </p>
            </div>
            <Link
              href="/dashboard"
              className="inline-flex h-11 items-center justify-center rounded-full bg-brand-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
            >
              Mulai Belajar
            </Link>
          </div>

          <ul className="grid gap-2 text-sm text-neutral-700 sm:grid-cols-2">
            {[
              "Semua tryout premium (110 soal per tryout)",
              "Pembahasan lengkap setiap soal",
              "Skor otomatis & ambang batas",
              "Riwayat pengerjaan",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="mt-0.5 text-success-600">✓</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

      {eceranAktif.length > 0 ? (
        <section className="flex flex-col gap-3">
          <div>
            <h2 className="font-display text-lg font-extrabold text-slate-800">
              Paket 1 Tryout
            </h2>
            <p className="text-sm text-neutral-600">
              Tryout yang sudah kamu beli satu per satu.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {eceranAktif.map((item) => (
              <Card
                key={item.tryout_id}
                className="flex flex-col gap-2 rounded-2xl border-neutral-200 p-5"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="success">Aktif</Badge>
                  <Badge tone="brand">1 Paket Soal</Badge>
                </div>
                <h3 className="font-semibold text-slate-800">
                  {judulTryout.get(item.tryout_id) ?? "Tryout SKD CPNS"}
                </h3>
                <p className="text-sm text-neutral-500">
                  Aktif sampai {formatTanggal(item.berlaku_sampai)}
                </p>
              </Card>
            ))}
          </div>
        </section>
      ) : null}

      {!premium && eceranAktif.length === 0 ? (
        <Card className="flex flex-col items-center gap-3 rounded-2xl border-dashed border-neutral-300 bg-white p-10 text-center">
          <h2 className="text-base font-bold text-slate-800">
            Belum ada paket aktif
          </h2>
          <p className="max-w-sm text-sm text-neutral-500">
            Kamu masih punya 1 tryout gratis. Buka Paket Lengkap untuk semua
            tryout premium atau beli 1 paket soal dari dashboard.
          </p>
          <Link
            href="/dashboard#paket-lengkap"
            className="mt-1 inline-flex h-11 items-center justify-center rounded-full bg-brand-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
          >
            Lihat Paket di Dashboard
          </Link>
        </Card>
      ) : null}

      <div className="flex flex-wrap gap-2">
        <Link
          href="/transaksi"
          className="inline-flex h-10 items-center justify-center rounded-lg border border-neutral-200 bg-white px-4 text-sm font-semibold text-neutral-700 transition-colors hover:border-brand-200 hover:text-brand-700"
        >
          Riwayat Transaksi
        </Link>
        <Link
          href="/dashboard"
          className="inline-flex h-10 items-center justify-center rounded-lg border border-neutral-200 bg-white px-4 text-sm font-semibold text-neutral-700 transition-colors hover:border-brand-200 hover:text-brand-700"
        >
          Ke Dashboard
        </Link>
      </div>
    </div>
  );
}
