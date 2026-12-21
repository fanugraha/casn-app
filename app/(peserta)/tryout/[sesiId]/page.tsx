import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { rpcAmbilSoalSesi, rpcSelesaikanTryout } from "@/lib/rpc";
import {
  ambilUrlGambar,
  petakanUrlGambarSoal,
} from "@/lib/gambar-soal";
import { uuidSchema } from "@/lib/validation/cat";
import { CatClient } from "@/components/cat/CatClient";
import { CatSkeleton } from "@/components/cat/CatSkeleton";
import { Card } from "@/components/ui-ext/Card";

export const instant = false;

export const metadata: Metadata = {
  title: "Simulasi CAT",
};

type Props = {
  params: Promise<{ sesiId: string }>;
};

export default async function TryoutPage({ params }: Props) {
  const { sesiId: mentah } = await params;
  const parsed = uuidSchema.safeParse(mentah);
  if (!parsed.success) notFound();
  const sesiId = parsed.data;

  await connection();
  const supabase = await createClient();

  const { data: sesi, error } = await supabase
    .from("sesi_tryout")
    .select("id, tryout_id, batas_waktu, selesai_at")
    .eq("id", sesiId)
    .maybeSingle();

  if (error) throw new Error("Gagal memuat sesi tryout.");
  if (!sesi) notFound();
  if (sesi.selesai_at) redirect(`/hasil/${sesi.id}`);

  const batasMs = new Date(sesi.batas_waktu).getTime();
  if (!Number.isFinite(batasMs)) throw new Error("Batas waktu sesi tidak valid.");

  const sekarang = new Date();
  if (sekarang.getTime() >= batasMs) {
    const selesai = await rpcSelesaikanTryout(supabase, sesi.id);
    if (!selesai.ok) {
      if (selesai.kode === "SESI_TIDAK_ADA") notFound();
      throw new Error("Gagal menyelesaikan tryout.");
    }
    redirect(`/hasil/${sesi.id}`);
  }

  const sisaDetikAwal = Math.max(0, Math.floor((batasMs - sekarang.getTime()) / 1000));

  return (
    <Suspense fallback={<CatSkeleton />}>
      <MuatCat
        sesiId={sesi.id}
        tryoutId={sesi.tryout_id}
        batasWaktuIso={new Date(sesi.batas_waktu).toISOString()}
        sekarangServerIso={sekarang.toISOString()}
        sisaDetikAwal={sisaDetikAwal}
      />
    </Suspense>
  );
}

type MuatCatProps = {
  sesiId: string;
  tryoutId: string;
  batasWaktuIso: string;
  sekarangServerIso: string;
  sisaDetikAwal: number;
};

async function MuatCat({
  sesiId,
  tryoutId,
  batasWaktuIso,
  sekarangServerIso,
  sisaDetikAwal,
}: MuatCatProps) {
  const supabase = await createClient();
  const [soalRes, tryoutRes] = await Promise.all([
    rpcAmbilSoalSesi(supabase, sesiId),
    supabase.from("tryout").select("judul").eq("id", tryoutId).maybeSingle(),
  ]);

  if (!soalRes.ok) throw new Error("Gagal memuat soal tryout.");
  if (tryoutRes.error) throw new Error("Gagal memuat tryout.");

  const nilaiGambar = soalRes.data.flatMap((soal) => [
    soal.gambar_url,
    ...soal.opsi.map((opsi) => opsi.gambar_url),
  ]);
  const petaGambar = await petakanUrlGambarSoal(supabase, nilaiGambar);
  const daftarSoal = soalRes.data.map((soal) => ({
    ...soal,
    gambar_url: ambilUrlGambar(petaGambar, soal.gambar_url),
    opsi: soal.opsi.map((opsi) => ({
      ...opsi,
      gambar_url: ambilUrlGambar(petaGambar, opsi.gambar_url),
    })),
  }));

  if (daftarSoal.length === 0) {
    return (
      <Card className="flex flex-col items-center gap-3 text-center">
        <h1 className="text-lg font-semibold text-foreground">Soal belum tersedia</h1>
        <p className="max-w-sm text-sm text-neutral-500">
          Tryout ini belum berisi soal. Coba lagi nanti atau hubungi admin.
        </p>
        <Link
          href="/dashboard"
          className="inline-flex h-11 items-center justify-center rounded-control bg-brand-600 px-4 text-sm font-medium text-white hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
        >
          Kembali ke dashboard
        </Link>
      </Card>
    );
  }

  return (
    <CatClient
      sesiId={sesiId}
      judul={tryoutRes.data?.judul ?? "Tryout"}
      soal={daftarSoal}
      batasWaktuIso={batasWaktuIso}
      sekarangServerIso={sekarangServerIso}
      sisaDetikAwal={sisaDetikAwal}
    />
  );
}
