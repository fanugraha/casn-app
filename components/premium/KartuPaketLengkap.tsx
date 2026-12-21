import { createClient } from "@/lib/supabase/server";
import { hargaPaketSchema } from "@/lib/validation/pembayaran";
import { formatRupiah } from "@/lib/format";
import { Badge } from "@/components/ui-ext/Badge";
import { Card } from "@/components/ui-ext/Card";
import { Skeleton } from "@/components/ui-ext/Skeleton";
import { TombolCobaLagi } from "@/components/ui-ext/TombolCobaLagi";
import { TombolBeliPaket } from "@/components/premium/TombolBeliPaket";

export function KartuPaketLengkapSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col gap-4 rounded-card border border-neutral-100 bg-background p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between"
    >
      <span className="sr-only">Memuat info Paket Lengkap…</span>
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <Skeleton className="h-5 w-36" />
          <Skeleton className="h-5 w-24 rounded-full" />
        </div>
        <Skeleton className="h-4 w-72 max-w-full" />
        <Skeleton className="h-4 w-52 max-w-full" />
      </div>
      <Skeleton className="h-11 w-full sm:w-44" />
    </div>
  );
}

export async function KartuPaketLengkap({
  email,
  checkoutUrl,
}: {
  email: string;
  checkoutUrl: string;
}) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("pengaturan")
    .select("nilai")
    .eq("kunci", "harga_paket")
    .maybeSingle();

  const parsed = hargaPaketSchema.safeParse(data?.nilai);
  const harga = parsed.success ? parsed.data : null;

  return (
    <Card
      id="paket-lengkap"
      className="flex flex-col gap-4 border-brand-100 bg-gradient-to-br from-brand-50 to-orange-50 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex min-w-0 flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-display text-lg font-extrabold text-brand-700">
            Paket Lengkap
          </h2>
          <Badge tone="brand">Sekali bayar</Badge>
        </div>
        <p className="text-sm text-neutral-500">
          Buka semua tryout premium dan aktif sampai tanggal tetap.
        </p>
        {error ? (
          <div
            role="alert"
            className="flex flex-wrap items-center gap-2 text-sm text-danger-700"
          >
            <span>Harga belum bisa dimuat.</span>
            <TombolCobaLagi label="Coba muat harga" />
          </div>
        ) : harga !== null ? (
          <p className="text-sm text-neutral-500">
            Harga{" "}
            <strong className="font-semibold text-foreground">
              {formatRupiah(harga)}
            </strong>
          </p>
        ) : (
          <p className="text-sm text-neutral-500">
            Harga belum diatur. Hubungi admin untuk info harga.
          </p>
        )}
      </div>

      <div className="shrink-0">
        <TombolBeliPaket email={email} checkoutUrl={checkoutUrl} harga={harga} />
      </div>
    </Card>
  );
}
