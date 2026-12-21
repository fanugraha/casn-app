import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { Badge } from "@/components/ui-ext/Badge";
import { Card } from "@/components/ui-ext/Card";
import { TombolMulaiTryout } from "@/components/dashboard/TombolMulaiTryout";
import { TombolBeliEceran } from "@/components/premium/TombolBeliEceran";
import { TautanTombol } from "@/components/ui-ext/TautanTombol";
import { TombolCobaLagi } from "@/components/ui-ext/TombolCobaLagi";
import { formatRupiah } from "@/lib/format";
import { apakahPremium } from "@/lib/premium";
import { hargaEceranSchema } from "@/lib/validation/pembayaran";

type Props = {
  userId: string;
  premium: boolean;
  email: string;
  checkoutUrlEceran: string;
};

const kelasTombolUtama =
  "inline-flex h-11 items-center justify-center rounded-control bg-brand-600 px-4 text-sm font-medium text-white transition-colors hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600";
const kelasTombolSekunder =
  "inline-flex h-11 items-center justify-center rounded-control bg-brand-50 px-4 text-sm font-medium text-brand-700 transition-colors hover:bg-brand-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600";

export async function DaftarTryout({
  userId,
  premium,
  email,
  checkoutUrlEceran,
}: Props) {
  await connection();
  const supabase = await createClient();

  const [tryoutRes, sesiRes, aksesRes, hargaRes] = await Promise.all([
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
    supabase
      .from("akses_eceran")
      .select("tryout_id, berlaku_sampai")
      .eq("user_id", userId),
    supabase
      .from("pengaturan")
      .select("nilai")
      .eq("kunci", "harga_eceran")
      .maybeSingle(),
  ]);

  if (tryoutRes.error) throw new Error("Gagal memuat daftar tryout.");
  if (sesiRes.error) throw new Error("Gagal memuat sesi tryout.");
  if (aksesRes.error) throw new Error("Gagal memuat akses paket soal.");

  const hargaGagal = Boolean(hargaRes.error);
  const hargaParsed = hargaEceranSchema.safeParse(hargaRes.data?.nilai);
  const hargaEceran = hargaParsed.success ? hargaParsed.data : null;

  const daftarTryout = tryoutRes.data ?? [];
  const sesiBerjalan = new Map<string, { id: string; batas_waktu: string }>();
  for (const sesi of sesiRes.data ?? []) {
    if (!sesiBerjalan.has(sesi.tryout_id)) {
      sesiBerjalan.set(sesi.tryout_id, { id: sesi.id, batas_waktu: sesi.batas_waktu });
    }
  }
  const aksesEceran = new Map<string, string>();
  for (const akses of aksesRes.data ?? []) {
    aksesEceran.set(akses.tryout_id, akses.berlaku_sampai);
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
        const punyaAksesEceran = apakahPremium(aksesEceran.get(t.id));
        const bolehDikerjakan = t.gratis || premium || punyaAksesEceran;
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
                {t.gratis ? (
                  <Badge tone="success">Gratis</Badge>
                ) : punyaAksesEceran && !premium ? (
                  <Badge tone="success">1 Paket Soal</Badge>
                ) : (
                  <Badge tone="warning">Premium</Badge>
                )}
                {masihWaktu ? <Badge tone="brand">Sedang dikerjakan</Badge> : null}
              </div>
              {t.deskripsi ? (
                <p className="text-sm text-neutral-500">{t.deskripsi}</p>
              ) : null}
              <p className="text-xs text-neutral-500">Durasi {t.durasi_menit} menit</p>
            </div>

            <div className="flex shrink-0 flex-col gap-2 sm:items-end">
              {!bolehDikerjakan ? (
                <div className="flex flex-col gap-2 sm:items-end">
                  <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                    <Badge tone="warning">Terkunci</Badge>
                    {hargaEceran !== null ? (
                      <span className="text-xs font-medium text-neutral-500">
                        1 paket soal {formatRupiah(hargaEceran)}
                      </span>
                    ) : null}
                  </div>
                  {hargaEceran !== null ? (
                    <>
                      <TombolBeliEceran
                        tryoutId={t.id}
                        judul={t.judul}
                        email={email}
                        harga={hargaEceran}
                        checkoutUrl={checkoutUrlEceran}
                      />
                      <TautanTombol
                        href="/dashboard#paket-lengkap"
                        variant="secondary"
                        size="sm"
                      >
                        Atau ambil Paket Lengkap
                      </TautanTombol>
                      <p className="max-w-[240px] text-xs text-neutral-500 sm:text-right">
                        1 paket soal membuka tryout ini + pembahasan.
                      </p>
                    </>
                  ) : hargaGagal ? (
                    <>
                      <p
                        role="alert"
                        className="flex flex-wrap items-center justify-end gap-2 text-xs text-danger-700"
                      >
                        Harga paket soal belum bisa dimuat.
                        <TombolCobaLagi label="Coba muat harga" />
                      </p>
                      <TautanTombol
                        href="/dashboard#paket-lengkap"
                        variant="secondary"
                        size="sm"
                      >
                        Ambil Paket Lengkap
                      </TautanTombol>
                    </>
                  ) : (
                    <>
                      <p className="max-w-[240px] text-xs text-neutral-500 sm:text-right">
                        Harga paket soal belum diatur. Hubungi admin atau ambil
                        Paket Lengkap.
                      </p>
                      <TautanTombol
                        href="/dashboard#paket-lengkap"
                        variant="secondary"
                        size="sm"
                      >
                        Ambil Paket Lengkap
                      </TautanTombol>
                    </>
                  )}
                </div>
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
