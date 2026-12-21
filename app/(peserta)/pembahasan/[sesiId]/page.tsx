import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { sedangPremium, wajibLogin } from "@/lib/auth";
import { apakahPremium } from "@/lib/premium";
import { createClient } from "@/lib/supabase/server";
import { rpcLihatPembahasan } from "@/lib/rpc";
import {
  ambilUrlGambar,
  petakanUrlGambarSoal,
} from "@/lib/gambar-soal";
import { uuidSchema } from "@/lib/validation/cat";
import type { OpsiContoh, SoalPembahasanContoh } from "@/lib/data-contoh";
import { PembahasanClient } from "@/components/pembahasan/PembahasanClient";
import { PembahasanTerkunci } from "@/components/pembahasan/PembahasanTerkunci";
import { PembahasanSkeleton } from "@/components/pembahasan/PembahasanSkeleton";

export const instant = false;

export const metadata: Metadata = {
  title: "Pembahasan Tryout",
};

type Props = {
  params: Promise<{ sesiId: string }>;
};

export default async function PembahasanPage({ params }: Props) {
  const { sesiId: mentah } = await params;
  const parsed = uuidSchema.safeParse(mentah);
  if (!parsed.success) notFound();

  await connection();
  const profil = await wajibLogin();

  return (
    <Suspense fallback={<PembahasanSkeleton />}>
      <IsiPembahasan
        sesiId={parsed.data}
        userId={profil.id}
        email={profil.email}
        premiumAwal={sedangPremium(profil)}
      />
    </Suspense>
  );
}

async function IsiPembahasan({
  sesiId,
  userId,
  email,
  premiumAwal,
}: {
  sesiId: string;
  userId: string;
  email: string;
  premiumAwal: boolean;
}) {
  await connection();
  const supabase = await createClient();

  const { data: sesi, error: sesiError } = await supabase
    .from("sesi_tryout")
    .select("tryout_id, selesai_at")
    .eq("id", sesiId)
    .maybeSingle();

  if (sesiError) throw new Error("Gagal memuat sesi tryout.");
  if (!sesi) notFound();
  if (!sesi.selesai_at) redirect(`/tryout/${sesiId}`);

  let bolehPembahasan = premiumAwal;
  if (!bolehPembahasan) {
    const { data: akses, error: aksesError } = await supabase
      .from("akses_eceran")
      .select("berlaku_sampai")
      .eq("user_id", userId)
      .eq("tryout_id", sesi.tryout_id)
      .maybeSingle();
    if (aksesError) throw new Error("Gagal memuat akses pembahasan.");
    bolehPembahasan = apakahPremium(akses?.berlaku_sampai);
  }

  if (!bolehPembahasan) return <PembahasanTerkunci />;

  const [tryoutRes, pembahasanRes] = await Promise.all([
    supabase.from("tryout").select("judul").eq("id", sesi.tryout_id).maybeSingle(),
    rpcLihatPembahasan(supabase, sesiId),
  ]);

  if (tryoutRes.error) throw new Error("Gagal memuat judul tryout.");
  if (!pembahasanRes.ok) throw new Error("Gagal memuat pembahasan tryout.");

  const nilaiGambar = pembahasanRes.data.flatMap((soal) => [
    soal.gambar_url,
    ...soal.opsi.map((opsi) => opsi.gambar_url),
  ]);
  const petaGambar = await petakanUrlGambarSoal(supabase, nilaiGambar);

  const daftar: SoalPembahasanContoh[] = pembahasanRes.data.map((soal) => ({
    nomor: soal.nomor,
    soalId: `nomor-${soal.nomor}`,
    kategori: soal.kategori,
    subTopik: "",
    pertanyaan: soal.pertanyaan,
    gambarUrl: ambilUrlGambar(petaGambar, soal.gambar_url),
    opsi: soal.opsi.map(
      (opsi): OpsiContoh => ({
        id: opsi.id,
        label: opsi.label as OpsiContoh["label"],
        teks: opsi.teks,
        nilai: opsi.nilai,
        gambarUrl: ambilUrlGambar(petaGambar, opsi.gambar_url),
      }),
    ),
    opsiDipilihId: soal.opsi_dipilih,
    pembahasan: soal.pembahasan ?? "Pembahasan belum tersedia.",
  }));

  return (
    <PembahasanClient
      judul={tryoutRes.data?.judul ?? "Tryout SKD CPNS"}
      email={email}
      daftar={daftar}
    />
  );
}
