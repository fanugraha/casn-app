"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { apakahPremium } from "@/lib/premium";
import { Badge } from "@/components/ui-ext/Badge";
import { Button } from "@/components/ui-ext/Button";
import { Card } from "@/components/ui-ext/Card";
import { tautanCheckoutAman } from "@/lib/checkout";

export type MenungguPembayaranProps = {
  userId: string;
  email: string;
  checkoutUrl: string;
  namaPaket?: string;
  tryoutId?: string;
};

type Status = "memeriksa" | "menunggu" | "galat" | "aktif";

const kelasTautanUtama =
  "inline-flex h-11 items-center justify-center rounded-lg bg-brand-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600";

export function MenungguPembayaran({
  userId,
  email,
  checkoutUrl,
  namaPaket,
  tryoutId,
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
        const supabase = ambilSupabase();
        const profilRes = await supabase
          .from("profiles")
          .select("premium_sampai")
          .eq("id", userId)
          .maybeSingle();

        const aksesRes = tryoutId
          ? await supabase
              .from("akses_eceran")
              .select("berlaku_sampai")
              .eq("user_id", userId)
              .eq("tryout_id", tryoutId)
              .maybeSingle()
          : null;

        if (!aktifRef.current || selesaiRef.current) return;

        if (profilRes.error || !profilRes.data || aksesRes?.error) {
          setPesanGalat(
            "Status pembayaran belum bisa dicek. Mencoba lagi otomatis…",
          );
          setStatus((sebelumnya) =>
            sebelumnya === "menunggu" ? sebelumnya : "galat",
          );
          return;
        }

        const eceranAktif = Boolean(
          aksesRes?.data && apakahPremium(aksesRes.data.berlaku_sampai),
        );
        if (apakahPremium(profilRes.data.premium_sampai) || eceranAktif) {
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
    [aktifkan, ambilSupabase, tryoutId, userId],
  );

  useEffect(() => {
    aktifRef.current = true;
    const supabase = ambilSupabase();
    let channel = supabase
      .channel(`pembayaran:${userId}:${tryoutId ?? "paket"}`)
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
      );
    if (tryoutId) {
      channel = channel.on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "akses_eceran",
          filter: `user_id=eq.${userId}`,
        },
        () => {
          void cekStatus(false);
        },
      );
    }
    channel.subscribe();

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
  }, [ambilSupabase, cekStatus, tryoutId, userId]);

  const tautanCheckout = tautanCheckoutAman(checkoutUrl);
  const labelPaket = namaPaket
    ? `paket 1 tryout ${namaPaket}`
    : "Paket Lengkap";

  if (status === "memeriksa") {
    return (
      <Card
        className="mx-auto flex max-w-lg flex-col items-center gap-3 rounded-2xl border-neutral-200 p-8 text-center"
        role="status"
        aria-live="polite"
      >
        <span
          aria-hidden
          className="size-6 animate-spin rounded-full border-2 border-brand-600 border-t-transparent"
        />
        <h1 className="font-display text-lg font-extrabold text-slate-800">
          Memeriksa status pembayaran…
        </h1>
        <p className="max-w-sm text-sm leading-relaxed text-neutral-500">
          Sebentar, kami cek apakah {labelPaket} sudah aktif.
        </p>
      </Card>
    );
  }

  if (status === "galat") {
    return (
      <Card
        className="mx-auto flex max-w-lg flex-col items-center gap-3 rounded-2xl border-neutral-200 p-8 text-center"
        role="alert"
      >
        <Badge tone="danger">Gagal mengecek</Badge>
        <h1 className="font-display text-lg font-extrabold text-slate-800">
          Status pembayaran belum bisa dicek
        </h1>
        <p className="max-w-sm text-sm leading-relaxed text-neutral-500">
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
            className="inline-flex h-11 items-center justify-center rounded-lg bg-brand-50 px-5 text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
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
        className="mx-auto flex max-w-lg flex-col items-center gap-3 rounded-2xl border-neutral-200 p-8 text-center"
        role="status"
        aria-live="polite"
      >
        <Badge tone="success">Paket aktif</Badge>
        <h1 className="font-display text-lg font-extrabold text-slate-800">
          Pembayaran berhasil!
        </h1>
        <p className="max-w-sm text-sm leading-relaxed text-neutral-500">
          {labelPaket} sudah aktif. Mengarahkan ke dashboard…
        </p>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Badge tone="warning">Menunggu pembayaran</Badge>
        <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-slate-800 sm:text-3xl">
          Selesaikan pembayaran {labelPaket}
        </h1>
        <p className="mt-1 text-sm text-neutral-600">
          Halaman ini mengecek status pembayaran otomatis setiap 5 detik.
        </p>
      </div>

      <Card className="flex flex-col gap-4 rounded-2xl border-neutral-200 p-6">
        <ol className="flex list-decimal flex-col gap-2 pl-5 text-sm text-foreground">
          <li>Selesaikan pembayaran di halaman Lynk.id yang sudah terbuka.</li>
          <li>
            Pastikan email pembayaran sama:{" "}
            <strong className="break-all">{email}</strong>
          </li>
          <li>
            Akses paket aktif otomatis setelah pembayaran terkonfirmasi, lalu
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
            className="inline-flex min-h-11 items-center text-sm font-semibold text-brand-700 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
          >
            ← Kembali ke dashboard
          </Link>
        </div>
      </Card>
    </div>
  );
}
