import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { sedangPremium, wajibLogin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { apakahPremium } from "@/lib/premium";
import { ambangBatasSchema } from "@/lib/validation/cat";
import type { SesiRiwayatContoh } from "@/lib/data-contoh";
import { RiwayatClient } from "@/components/riwayat/RiwayatClient";
import { RiwayatSkeleton } from "@/components/riwayat/RiwayatSkeleton";

export const instant = false;

export const metadata: Metadata = {
  title: "Riwayat Pengerjaan",
};

export default async function RiwayatPage() {
  const profil = await wajibLogin();

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="text-sm font-medium text-brand-700">Riwayat</p>
        <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-slate-800 sm:text-3xl">
          Riwayat pengerjaan
        </h1>
        <p className="mt-1 text-sm text-neutral-600">
          Lihat kembali skor dan pembahasan tryout yang sudah kamu selesaikan.
        </p>
      </div>

      <Suspense fallback={<RiwayatSkeleton />}>
        <IsiRiwayat userId={profil.id} premium={sedangPremium(profil)} />
      </Suspense>
    </div>
  );
}

async function IsiRiwayat({
  userId,
  premium,
}: {
  userId: string;
  premium: boolean;
}) {
  await connection();
  const supabase = await createClient();

  const [sesiRes, pengaturanRes, aksesRes] = await Promise.all([
    supabase
      .from("sesi_tryout")
      .select(
        "id, tryout_id, selesai_at, skor_twk, skor_tiu, skor_tkp, skor_total, lulus",
      )
      .eq("user_id", userId)
      .not("selesai_at", "is", null)
      .order("selesai_at", { ascending: false }),
    supabase
      .from("pengaturan")
      .select("nilai")
      .eq("kunci", "ambang_batas")
      .maybeSingle(),
    premium
      ? Promise.resolve({ data: [], error: null })
      : supabase
          .from("akses_eceran")
          .select("tryout_id, berlaku_sampai")
          .eq("user_id", userId),
  ]);

  if (sesiRes.error) throw new Error("Gagal memuat riwayat pengerjaan.");
  if (pengaturanRes.error) throw new Error("Gagal memuat ambang batas.");
  if (aksesRes.error) throw new Error("Gagal memuat akses pembahasan.");

  const tryoutBerbayar = new Set(
    (aksesRes.data ?? [])
      .filter((item) => apakahPremium(item.berlaku_sampai))
      .map((item) => item.tryout_id),
  );

  const ambang = ambangBatasSchema.safeParse(pengaturanRes.data?.nilai);
  if (!ambang.success || !ambang.data) {
    throw new Error("Ambang batas belum diatur.");
  }

  const daftarSesi = sesiRes.data ?? [];
  const idTryout = Array.from(new Set(daftarSesi.map((sesi) => sesi.tryout_id)));
  const petaJudul = new Map<string, string>();

  if (idTryout.length > 0) {
    const { data: daftarTryout, error: tryoutError } = await supabase
      .from("tryout")
      .select("id, judul")
      .in("id", idTryout);
    if (tryoutError) throw new Error("Gagal memuat data tryout.");
    for (const tryout of daftarTryout ?? []) {
      petaJudul.set(tryout.id, tryout.judul);
    }
  }

  const daftar: SesiRiwayatContoh[] = daftarSesi.map((sesi) => ({
    id: sesi.id,
    judul: petaJudul.get(sesi.tryout_id) ?? "Tryout SKD CPNS",
    selesaiAt: sesi.selesai_at ?? "",
    skorTwk: sesi.skor_twk ?? 0,
    skorTiu: sesi.skor_tiu ?? 0,
    skorTkp: sesi.skor_tkp ?? 0,
    skorTotal: sesi.skor_total ?? 0,
    lulus: Boolean(sesi.lulus),
    bolehPembahasan: premium || tryoutBerbayar.has(sesi.tryout_id),
  }));

  return <RiwayatClient daftar={daftar} ambangBatas={ambang.data} />;
}
