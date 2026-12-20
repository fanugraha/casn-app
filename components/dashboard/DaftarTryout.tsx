import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { Badge } from "@/components/ui-ext/Badge";
import { Card } from "@/components/ui-ext/Card";
import { TombolMulaiTryout } from "@/components/dashboard/TombolMulaiTryout";

type Props = {
  userId: string;
  premium: boolean;
};

const kelasTombolUtama =
  "inline-flex h-11 items-center justify-center rounded-control bg-brand-600 px-4 text-sm font-medium text-white transition-colors hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600";
const kelasTombolSekunder =
  "inline-flex h-11 items-center justify-center rounded-control bg-brand-50 px-4 text-sm font-medium text-brand-700 transition-colors hover:bg-brand-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600";

export async function DaftarTryout({ userId, premium }: Props) {
  await connection();
  const supabase = await createClient();

  const [tryoutRes, sesiRes] = await Promise.all([
    supabase
      .from("tryout")
      .select("id, judul, deskripsi, durasi_menit, gratis, urutan")
      .eq("aktif", true)
      .order("urutan", { ascending: true })
      .order("judul", { ascending: true }),
    supabase
      .from("sesi_tryout")
      .select("id, tryout_id, batas_waktu")
      .eq("user_id", userId)
      .is("selesai_at", null),
  ]);

  if (tryoutRes.error) throw new Error("Gagal memuat daftar tryout.");
  if (sesiRes.error) throw new Error("Gagal memuat sesi tryout.");

  const daftarTryout = tryoutRes.data ?? [];
  const sesiBerjalan = new Map<string, { id: string; batas_waktu: string }>();
  for (const sesi of sesiRes.data ?? []) {
    if (!sesiBerjalan.has(sesi.tryout_id)) {
      sesiBerjalan.set(sesi.tryout_id, { id: sesi.id, batas_waktu: sesi.batas_waktu });
    }
  }

  if (daftarTryout.length === 0) {
    return (
      <Card className="flex flex-col items-center gap-2 text-center">
        <h2 className="text-base font-semibold text-foreground">Belum ada tryout</h2>
        <p className="max-w-sm text-sm text-neutral-500">
          Saat ini belum ada tryout yang bisa dikerjakan. Cek lagi nanti, ya.
        </p>
      </Card>
    );
  }

  const sekarang = new Date().getTime();

  return (
    <div className="flex flex-col gap-4">
      {daftarTryout.map((t) => {
        const bolehDikerjakan = t.gratis || premium;
        const sesi = sesiBerjalan.get(t.id);
        const batasMs = sesi ? new Date(sesi.batas_waktu).getTime() : 0;
        const masihWaktu = Boolean(sesi) && Number.isFinite(batasMs) && batasMs > sekarang;

        return (
          <Card
            key={t.id}
            className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex min-w-0 flex-col gap-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-semibold text-foreground">{t.judul}</h2>
                <Badge tone={t.gratis ? "success" : "warning"}>
                  {t.gratis ? "Gratis" : "Premium"}
                </Badge>
                {masihWaktu ? <Badge tone="brand">Sedang dikerjakan</Badge> : null}
              </div>
              {t.deskripsi ? (
                <p className="text-sm text-neutral-500">{t.deskripsi}</p>
              ) : null}
              <p className="text-xs text-neutral-500">Durasi {t.durasi_menit} menit</p>
            </div>

            <div className="flex shrink-0 flex-col gap-2 sm:items-end">
              {!bolehDikerjakan ? (
                <>
                  <button
                    type="button"
                    disabled
                    className="inline-flex h-11 cursor-not-allowed items-center justify-center rounded-control bg-neutral-100 px-4 text-sm font-medium text-neutral-500"
                  >
                    Terkunci
                  </button>
                  <p className="max-w-[220px] text-xs text-neutral-500 sm:text-right">
                    Butuh Paket Lengkap untuk membuka tryout ini.
                  </p>
                </>
              ) : sesi && masihWaktu ? (
                <Link href={`/tryout/${sesi.id}`} className={kelasTombolUtama}>
                  Lanjutkan
                </Link>
              ) : sesi && !masihWaktu ? (
                <Link href={`/hasil/${sesi.id}`} className={kelasTombolSekunder}>
                  Lihat hasil
                </Link>
              ) : (
                <TombolMulaiTryout tryoutId={t.id} />
              )}
            </div>
          </Card>
        );
      })}
    </div>
  );
}
