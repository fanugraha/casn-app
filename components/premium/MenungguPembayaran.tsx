"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { apakahPremium } from "@/lib/premium";
import { Badge } from "@/components/ui-ext/Badge";
import { Button } from "@/components/ui-ext/Button";
import { Card } from "@/components/ui-ext/Card";

export type MenungguPembayaranProps = {
  userId: string;
  email: string;
  checkoutUrl: string;
};

type Status = "memeriksa" | "menunggu" | "galat" | "aktif";

const kelasTautanUtama =
  "inline-flex h-11 items-center justify-center rounded-control bg-brand-600 px-4 text-sm font-medium text-white transition-colors hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600";

function tautanCheckoutAman(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export function MenungguPembayaran({
  userId,
  email,
  checkoutUrl,
}: MenungguPembayaranProps) {
  const router = useRouter();
  const [status, setStatus] = useState<Status>("memeriksa");
  const [pesanGalat, setPesanGalat] = useState<string | null>(null);
  const [memeriksaManual, setMemeriksaManual] = useState(false);
  const selesaiRef = useRef(false);
  const sedangCekRef = useRef(false);
  const aktifRef = useRef(true);
  const supabaseRef = useRef<ReturnType<typeof createClient> | null>(null);

  const ambilSupabase = useCallback(() => {
    if (!supabaseRef.current) supabaseRef.current = createClient();
    return supabaseRef.current;
  }, []);

  const aktifkan = useCallback(() => {
    if (selesaiRef.current) return;
    selesaiRef.current = true;
    setStatus("aktif");
    setPesanGalat(null);
    router.replace("/dashboard");
    router.refresh();
  }, [router]);

  const cekStatus = useCallback(
    async (manual: boolean) => {
      if (selesaiRef.current || sedangCekRef.current) return;
      sedangCekRef.current = true;
      if (manual) setMemeriksaManual(true);

      try {
        const { data, error } = await ambilSupabase()
          .from("profiles")
          .select("premium_sampai")
          .eq("id", userId)
          .maybeSingle();

        if (!aktifRef.current || selesaiRef.current) return;

        if (error || !data) {
          setPesanGalat(
            "Status pembayaran belum bisa dicek. Mencoba lagi otomatis…",
          );
          setStatus((sebelumnya) =>
            sebelumnya === "menunggu" ? sebelumnya : "galat",
          );
          return;
        }

        if (apakahPremium(data.premium_sampai)) {
          aktifkan();
          return;
        }

        setPesanGalat(null);
        setStatus((sebelumnya) =>
          sebelumnya === "aktif" ? sebelumnya : "menunggu",
        );
      } catch {
        if (!aktifRef.current || selesaiRef.current) return;
        setPesanGalat(
          "Koneksi bermasalah saat mengecek status. Mencoba lagi otomatis…",
        );
        setStatus((sebelumnya) =>
          sebelumnya === "menunggu" ? sebelumnya : "galat",
        );
      } finally {
        sedangCekRef.current = false;
        if (aktifRef.current) setMemeriksaManual(false);
      }
    },
    [aktifkan, ambilSupabase, userId],
  );

  useEffect(() => {
    aktifRef.current = true;
    const supabase = ambilSupabase();
    const channel = supabase
      .channel(`profil-premium:${userId}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "profiles",
          filter: `id=eq.${userId}`,
        },
        () => {
          void cekStatus(false);
        },
      )
      .subscribe();

    const pemeriksaanAwal = window.setTimeout(() => {
      void cekStatus(false);
    }, 0);

    const interval = window.setInterval(() => {
      void cekStatus(false);
    }, 5000);

    function cekSaatFokus() {
      if (document.visibilityState === "visible") void cekStatus(false);
    }
    window.addEventListener("focus", cekSaatFokus);
    document.addEventListener("visibilitychange", cekSaatFokus);

    return () => {
      aktifRef.current = false;
      window.clearTimeout(pemeriksaanAwal);
      window.clearInterval(interval);
      window.removeEventListener("focus", cekSaatFokus);
      document.removeEventListener("visibilitychange", cekSaatFokus);
      void supabase.removeChannel(channel);
    };
  }, [ambilSupabase, cekStatus, userId]);

  const tautanCheckout = tautanCheckoutAman(checkoutUrl);

  if (status === "memeriksa") {
    return (
      <Card
        className="flex flex-col items-center gap-3 text-center"
        role="status"
        aria-live="polite"
      >
        <span
          aria-hidden
          className="size-6 animate-spin rounded-full border-2 border-brand-600 border-t-transparent"
        />
        <h1 className="text-lg font-semibold text-foreground">
          Memeriksa status pembayaran…
        </h1>
        <p className="max-w-sm text-sm text-neutral-500">
          Sebentar, kami cek apakah Paket Lengkap sudah aktif.
        </p>
      </Card>
    );
  }

  if (status === "galat") {
    return (
      <Card
        className="flex flex-col items-center gap-3 text-center"
        role="alert"
      >
        <Badge tone="danger">Gagal mengecek</Badge>
        <h1 className="text-lg font-semibold text-foreground">
          Status pembayaran belum bisa dicek
        </h1>
        <p className="max-w-sm text-sm text-neutral-500">
          {pesanGalat ??
            "Koneksi ke server sedang bermasalah. Coba lagi sebentar lagi."}
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <Button
            type="button"
            onClick={() => void cekStatus(true)}
            loading={memeriksaManual}
            disabled={memeriksaManual}
          >
            Coba lagi
          </Button>
          <Link
            href="/dashboard"
            className="inline-flex h-11 items-center justify-center rounded-control bg-brand-50 px-4 text-sm font-medium text-brand-700 transition-colors hover:bg-brand-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
          >
            Kembali ke dashboard
          </Link>
        </div>
      </Card>
    );
  }

  if (status === "aktif") {
    return (
      <Card
        className="flex flex-col items-center gap-3 text-center"
        role="status"
        aria-live="polite"
      >
        <Badge tone="success">Premium aktif</Badge>
        <h1 className="text-lg font-semibold text-foreground">
          Pembayaran berhasil!
        </h1>
        <p className="max-w-sm text-sm text-neutral-500">
          Paket Lengkap sudah aktif. Mengarahkan ke dashboard…
        </p>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Badge tone="warning">Menunggu pembayaran</Badge>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
          Selesaikan pembayaran Paket Lengkap
        </h1>
        <p className="mt-1 text-sm text-neutral-500">
          Halaman ini mengecek status pembayaran otomatis setiap 5 detik.
        </p>
      </div>

      <Card className="flex flex-col gap-4">
        <ol className="flex list-decimal flex-col gap-2 pl-5 text-sm text-foreground">
          <li>Selesaikan pembayaran di halaman Lynk.id yang sudah terbuka.</li>
          <li>
            Pastikan email pembayaran sama:{" "}
            <strong className="break-all">{email}</strong>
          </li>
          <li>
            Akses premium aktif otomatis setelah pembayaran terkonfirmasi, lalu
            kamu diarahkan ke dashboard.
          </li>
        </ol>

        <div className="flex flex-wrap items-center gap-2">
          {tautanCheckout ? (
            <a
              href={tautanCheckout}
              target="_blank"
              rel="noopener noreferrer"
              className={kelasTautanUtama}
            >
              Buka halaman pembayaran
            </a>
          ) : null}
          <Button
            type="button"
            variant="secondary"
            onClick={() => void cekStatus(true)}
            loading={memeriksaManual}
            disabled={memeriksaManual}
          >
            Cek status sekarang
          </Button>
        </div>

        {pesanGalat ? (
          <p
            role="alert"
            className="rounded-control border border-warning-200 bg-warning-50 px-3 py-2 text-sm text-warning-700"
          >
            {pesanGalat}
          </p>
        ) : null}

        <p
          role="status"
          aria-live="polite"
          className="flex items-center gap-2 text-xs text-neutral-500"
        >
          <span
            aria-hidden
            className="size-2 animate-pulse rounded-full bg-warning-600"
          />
          Menunggu konfirmasi pembayaran…
        </p>

        <div>
          <Link
            href="/dashboard"
            className="text-sm font-medium text-brand-700 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
          >
            Kembali ke dashboard
          </Link>
        </div>
      </Card>
    </div>
  );
}
