import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { sedangPremium, wajibLogin } from "@/lib/auth";
import { apakahPremium } from "@/lib/premium";
import { rpcSelesaikanTryout } from "@/lib/rpc";
import { ambangBatasSchema, uuidSchema } from "@/lib/validation/cat";
import { Badge } from "@/components/ui-ext/Badge";
import { Card } from "@/components/ui-ext/Card";
import { Skeleton } from "@/components/ui-ext/Skeleton";
import { TawaranSkor } from "@/components/hasil/TawaranSkor";

export const instant = false;

export const metadata: Metadata = {
  title: "Hasil Tryout",
};

type Props = {
  params: Promise<{ sesiId: string }>;
};

type SkorSesi = {
  twk: number;
  tiu: number;
  tkp: number;
  total: number;
};

export default async function HasilPage({ params }: Props) {
  const { sesiId: mentah } = await params;
  const parsed = uuidSchema.safeParse(mentah);
  if (!parsed.success) notFound();
  const sesiId = parsed.data;

  await connection();
  const supabase = await createClient();

  const { data: sesiAwal, error } = await supabase
    .from("sesi_tryout")
    .select(
      "id, tryout_id, batas_waktu, selesai_at, skor_twk, skor_tiu, skor_tkp, skor_total, lulus",
    )
    .eq("id", sesiId)
    .maybeSingle();

  if (error) throw new Error("Gagal memuat sesi tryout.");
  if (!sesiAwal) notFound();

  let sesi = sesiAwal;

  if (!sesi.selesai_at) {
    const batasMs = new Date(sesi.batas_waktu).getTime();
    const sudahLewat =
      Number.isFinite(batasMs) && new Date().getTime() >= batasMs;
    if (!sudahLewat) redirect(`/tryout/${sesi.id}`);

    const selesai = await rpcSelesaikanTryout(supabase, sesi.id);
    if (!selesai.ok) {
      if (selesai.kode === "SESI_TIDAK_ADA") notFound();
      throw new Error("Gagal menyelesaikan tryout.");
    }

    const { data: sesiFinal, error: errorFinal } = await supabase
      .from("sesi_tryout")
      .select(
        "id, tryout_id, batas_waktu, selesai_at, skor_twk, skor_tiu, skor_tkp, skor_total, lulus",
      )
      .eq("id", sesi.id)
      .maybeSingle();

    if (errorFinal) throw new Error("Gagal memuat hasil tryout.");
    if (!sesiFinal) notFound();
    sesi = sesiFinal;
  }

  const skor: SkorSesi = {
    twk: sesi.skor_twk ?? 0,
    tiu: sesi.skor_tiu ?? 0,
    tkp: sesi.skor_tkp ?? 0,
    total: sesi.skor_total ?? 0,
  };

  return (
    <Suspense fallback={<HasilSkeleton />}>
      <IsiHasil
        sesiId={sesi.id}
        tryoutId={sesi.tryout_id}
        skor={skor}
        lulus={Boolean(sesi.lulus)}
      />
    </Suspense>
  );
}

async function IsiHasil({
  sesiId,
  tryoutId,
  skor,
  lulus,
}: {
  sesiId: string;
  tryoutId: string;
  skor: SkorSesi;
  lulus: boolean;
}) {
  const supabase = await createClient();
  const profil = await wajibLogin();
  const premium = sedangPremium(profil);
  const [tryoutRes, pengaturanRes] = await Promise.all([
    supabase.from("tryout").select("judul").eq("id", tryoutId).maybeSingle(),
    supabase.from("pengaturan").select("nilai").eq("kunci", "ambang_batas").maybeSingle(),
  ]);

  if (tryoutRes.error) throw new Error("Gagal memuat tryout.");
  if (pengaturanRes.error) throw new Error("Gagal memuat ambang batas.");

  const aksesRes = premium
    ? null
    : await supabase
        .from("akses_eceran")
        .select("berlaku_sampai")
        .eq("user_id", profil.id)
        .eq("tryout_id", tryoutId)
        .maybeSingle();

  if (aksesRes?.error) throw new Error("Gagal memuat akses pembahasan.");

  const bolehPembahasan =
    premium || apakahPremium(aksesRes?.data?.berlaku_sampai);

  const ambang = ambangBatasSchema.safeParse(pengaturanRes.data?.nilai);
  if (!ambang.success || !ambang.data) throw new Error("Ambang batas belum diatur.");

  const kategori = [
    { label: "TWK", skor: skor.twk, ambang: ambang.data.twk },
    { label: "TIU", skor: skor.tiu, ambang: ambang.data.tiu },
    { label: "TKP", skor: skor.tkp, ambang: ambang.data.tkp },
  ];

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="text-sm font-medium text-brand-700">Hasil Tryout</p>
        <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-slate-800 sm:text-3xl">
          {tryoutRes.data?.judul ?? "Tryout"}
        </h1>
      </div>

      <Card className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-neutral-500">Skor total</p>
          <p className="text-4xl font-semibold tabular-nums text-brand-700">{skor.total}</p>
        </div>
        <Badge tone={lulus ? "success" : "danger"}>
          {lulus ? "Lulus ambang batas" : "Belum lulus ambang batas"}
        </Badge>
      </Card>

      <div className="grid gap-3 sm:grid-cols-3">
        {kategori.map((k) => {
          const memenuhi = k.skor >= k.ambang;
          const persen =
            k.ambang > 0
              ? Math.min(100, Math.round((k.skor / k.ambang) * 100))
              : 0;
          return (
            <Card key={k.label} className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium text-neutral-500">{k.label}</p>
                <Badge tone={memenuhi ? "success" : "danger"}>
                  {memenuhi ? "Memenuhi" : "Belum"}
                </Badge>
              </div>
              <p className="text-2xl font-semibold tabular-nums text-foreground">{k.skor}</p>
              <div
                aria-hidden
                className="h-2 overflow-hidden rounded-full bg-neutral-100"
              >
                <div
                  className={`h-full rounded-full ${
                    memenuhi ? "bg-success-600" : "bg-danger-600"
                  }`}
                  style={{ width: `${persen}%` }}
                />
              </div>
              <p className="text-xs text-neutral-500">Ambang batas {k.ambang}</p>
            </Card>
          );
        })}
      </div>

      <p className="text-sm text-neutral-500">
        Skor dihitung otomatis saat tryout selesai.
      </p>

      {bolehPembahasan ? (
        <Card className="flex flex-col gap-3 border-brand-100 bg-brand-50/50 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-foreground">
              Pembahasan sudah tersedia
            </h2>
            <p className="mt-1 text-sm text-neutral-500">
              Pelajari setiap soal, kunci jawaban, dan penjelasannya.
            </p>
          </div>
          <Link
            href={`/pembahasan/${sesiId}`}
            className="inline-flex h-11 shrink-0 items-center justify-center rounded-control bg-brand-600 px-4 text-sm font-medium text-white hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
          >
            Buka pembahasan
          </Link>
        </Card>
      ) : (
        <TawaranSkor
          lulus={lulus}
          skorTotal={skor.total}
          totalAmbang={ambang.data.twk + ambang.data.tiu + ambang.data.tkp}
          kurang={kategori
            .filter((item) => item.skor < item.ambang)
            .map((item) => ({
              label: item.label,
              selisih: item.ambang - item.skor,
            }))}
        />
      )}

      <div className="flex flex-wrap gap-2">
        <Link
          href="/dashboard"
          className="inline-flex h-11 items-center justify-center rounded-control bg-brand-600 px-4 text-sm font-medium text-white hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
        >
          Kembali ke dashboard
        </Link>
        <Link
          href="/riwayat"
          className="inline-flex h-11 items-center justify-center rounded-control bg-brand-50 px-4 text-sm font-medium text-brand-700 hover:bg-brand-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
        >
          Lihat riwayat
        </Link>
      </div>
    </div>
  );
}

function HasilSkeleton() {
  return (
    <div className="flex flex-col gap-5" role="status" aria-live="polite">
      <span className="sr-only">Memuat hasil tryout…</span>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-8 w-64 max-w-full" />
      </div>
      <div className="flex items-center justify-between rounded-card border border-neutral-100 bg-background p-5 shadow-sm">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-10 w-24" />
        </div>
        <Skeleton className="h-6 w-40 rounded-full" />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {[1, 2, 3].map((n) => (
          <div
            key={n}
            className="flex flex-col gap-2 rounded-card border border-neutral-100 bg-background p-5 shadow-sm"
          >
            <Skeleton className="h-4 w-12" />
            <Skeleton className="h-8 w-16" />
            <Skeleton className="h-3 w-28" />
          </div>
        ))}
      </div>
      <Skeleton className="h-11 w-48" />
    </div>
  );
}
