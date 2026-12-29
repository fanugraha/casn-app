import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { ambilProfil, sedangPremium, type ProfilPeserta } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { apakahPremium } from "@/lib/premium";
import { formatRupiah, formatTanggal } from "@/lib/format";
import { Badge } from "@/components/ui-ext/Badge";
import { Card } from "@/components/ui-ext/Card";
import { TautanTombol } from "@/components/ui-ext/TautanTombol";
import { TombolCobaLagi } from "@/components/ui-ext/TombolCobaLagi";
import { FormAktivasi } from "@/components/auth/FormAktivasi";
import { FormKlaimEceran } from "@/components/aktivasi/FormKlaimEceran";

export const instant = false;

export const metadata: Metadata = {
  title: "Aktivasi Pembelian Lynk",
  description:
    "Aktivasi pembelian Tryout SKD CPNS dari Lynk.id tanpa password: klik Lanjut dengan Google atau masukkan email + Ref ID pembayaran, akses langsung aktif.",
};

export default async function AktivasiPage() {
  await connection();
  const profil = await ambilProfil();

  return (
    <div className="w-full max-w-3xl">
      {profil ? <PanelTerverifikasi profil={profil} /> : <PanelAktivasi />}
    </div>
  );
}

function PanelAktivasi() {
  return (
    <div className="flex flex-col gap-5">
      <header className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-700 via-brand-600 to-brand-700 p-6 text-white shadow-sm sm:p-8">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-white/10 blur-3xl"
        />
        <div className="relative">
          <span className="inline-flex items-center rounded-full bg-amber-400 px-3 py-1 text-xs font-bold text-brand-900">
            Pintu Khusus Pembeli Lynk.id
          </span>
          <h1 className="mt-3 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
            Aktivasi pembelian Lynk.id
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-brand-100">
            Tidak perlu password. Klik <strong>Lanjut dengan Google</strong>{" "}
            memakai email yang sama saat membayar, atau masukkan email +{" "}
            <strong>Ref ID</strong> dari struk Lynk.id untuk langsung masuk.
          </p>
        </div>
      </header>

      <Card className="flex flex-col gap-5 p-6 sm:p-8">
        <div className="grid gap-3 text-xs text-neutral-600 sm:grid-cols-3">
          {[
            "Bayar di Lynk.id memakai email yang kamu punya",
            "Buka halaman ini: klik Lanjut dengan Google, atau isi email + Ref ID dari struk Lynk.id",
            "Langsung masuk tanpa password — Paket Lengkap terbuka semua, atau pilih 1 tryout untuk paket eceran",
          ].map((teks, indeks) => (
            <div
              key={teks}
              className="flex items-start gap-2.5 rounded-control border border-neutral-100 bg-neutral-50/60 p-3"
            >
              <span
                aria-hidden
                className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-50 font-display text-xs font-extrabold text-brand-700"
              >
                {indeks + 1}
              </span>
              <span className="leading-relaxed">{teks}</span>
            </div>
          ))}
        </div>

        <FormAktivasi />

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-neutral-100 pt-4 text-xs text-neutral-500">
          <Link
            href="/login"
            className="font-semibold text-brand-700 underline underline-offset-2 hover:text-brand-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
          >
            Sudah punya password? Masuk biasa
          </Link>
          <Link
            href="/sudah-bayar"
            className="font-semibold text-brand-700 underline underline-offset-2 hover:text-brand-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
          >
            Baca panduan aktivasi
          </Link>
        </div>
      </Card>

      <Card className="flex flex-col gap-2 border-warning-200 bg-warning-50">
        <p className="text-sm font-semibold text-warning-700">
          Email harus sama dengan email pembayaran; Ref ID bersifat rahasia
        </p>
        <p className="text-xs leading-relaxed text-warning-700">
          Lynk.id tidak membuatkan password untuk website ini. Akses hanya
          dicocokkan ke email yang dipakai saat membayar. Perlakukan Ref ID
          seperti kode rahasia; kalau email berbeda atau butuh bantuan, hubungi{" "}
          <Link
            href="/kontak"
            className="font-semibold underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-warning-700"
          >
            Kontak
          </Link>{" "}
          dengan menyertakan Ref ID pembayaran.
        </p>
      </Card>
    </div>
  );
}

async function PanelTerverifikasi({ profil }: { profil: ProfilPeserta }) {
  const supabase = await createClient();
  const premium = sedangPremium(profil);
  const [aksesRes, pendingRes, tryoutRes] = await Promise.all([
    supabase
      .from("akses_eceran")
      .select("tryout_id, berlaku_sampai")
      .eq("user_id", profil.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("transaksi")
      .select("ref_id, jumlah, created_at")
      .eq("email", profil.email)
      .eq("jenis", "eceran")
      .eq("status", "pending_user")
      .is("tryout_id", null)
      .order("created_at", { ascending: false }),
    supabase
      .from("tryout")
      .select("id, judul")
      .eq("aktif", true)
      .eq("gratis", false)
      .order("urutan", { ascending: true })
      .order("judul", { ascending: true }),
  ]);

  if (aksesRes.error || pendingRes.error || tryoutRes.error) {
    return (
      <Card className="flex flex-col items-center gap-3 text-center">
        <h1 className="font-display text-xl font-extrabold text-slate-800">
          Status aktivasi belum bisa dimuat
        </h1>
        <p className="max-w-sm text-sm text-neutral-600">
          Koneksi ke server sedang bermasalah. Coba muat ulang status sebentar
          lagi.
        </p>
        <TombolCobaLagi label="Muat ulang status" />
      </Card>
    );
  }

  const aksesAktif = (aksesRes.data ?? []).filter((item) =>
    apakahPremium(item.berlaku_sampai),
  );
  const idAktif = new Set(aksesAktif.map((item) => item.tryout_id));
  const daftarTryout = tryoutRes.data ?? [];
  const judulTryout = new Map(daftarTryout.map((item) => [item.id, item.judul]));
  const opsiTryout = daftarTryout
    .filter((item) => !idAktif.has(item.id))
    .map((item) => ({ nilai: item.id, label: item.judul }));
  const pending = pendingRes.data ?? [];
  const adaAkses = premium || aksesAktif.length > 0;

  return (
    <div className="flex flex-col gap-5">
      <header className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-700 via-brand-600 to-brand-700 p-6 text-white shadow-sm sm:p-8">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-white/10 blur-3xl"
        />
        <div className="relative">
          <span className="inline-flex items-center rounded-full bg-amber-400 px-3 py-1 text-xs font-bold text-brand-900">
            Aktivasi Pembelian Lynk.id
          </span>
          <h1 className="mt-3 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
            Halo, {profil.nama || "Peserta"}!
          </h1>
          <p className="mt-2 text-sm text-brand-100">
            Kamu sudah masuk dengan email{" "}
            <strong className="break-all font-semibold text-white">
              {profil.email}
            </strong>
            . Akses pembelian Lynk.id dengan email ini dicek otomatis.
          </p>
        </div>
      </header>

      {premium ? (
        <Card className="flex flex-col gap-3 border-success-100 bg-success-50 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Badge tone="success">Aktif</Badge>
            <h2 className="mt-2 font-display text-lg font-extrabold text-slate-800">
              Paket Lengkap aktif
            </h2>
            <p className="mt-1 text-sm text-neutral-600">
              Semua tryout premium dan pembahasan terbuka sampai{" "}
              {formatTanggal(profil.premium_sampai ?? "")}.
            </p>
          </div>
          <TautanTombol href="/dashboard" className="shrink-0">
            Buka Dashboard
          </TautanTombol>
        </Card>
      ) : null}

      {aksesAktif.length > 0 ? (
        <section className="flex flex-col gap-3">
          <h2 className="font-display text-base font-extrabold text-slate-800">
            Paket 1 Tryout aktif
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {aksesAktif.map((item) => (
              <Card key={item.tryout_id} className="flex flex-col gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="success">Aktif</Badge>
                  <Badge tone="brand">1 Paket Soal</Badge>
                </div>
                <p className="font-semibold text-slate-800">
                  {judulTryout.get(item.tryout_id) ?? "Tryout SKD CPNS"}
                </p>
                <p className="text-sm text-neutral-500">
                  Aktif sampai {formatTanggal(item.berlaku_sampai)}
                </p>
              </Card>
            ))}
          </div>
        </section>
      ) : null}

      {pending.length > 0 ? (
        <section className="flex flex-col gap-3">
          <div>
            <h2 className="font-display text-base font-extrabold text-slate-800">
              Pembayaran 1 Paket Soal menunggu pilihan tryout
            </h2>
            <p className="mt-1 text-sm text-neutral-600">
              Pembayaran Lynk.id sudah tercatat. Pilih satu tryout premium yang
              ingin kamu buka (hanya satu tryout per paket).
            </p>
          </div>
          {pending.map((trx) => (
            <Card key={trx.ref_id} className="flex flex-col gap-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    1 Paket Soal · {formatRupiah(Number(trx.jumlah ?? 0))}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-neutral-500">
                    Ref ID: {trx.ref_id}
                  </p>
                </div>
                <Badge tone="warning">Perlu pilih tryout</Badge>
              </div>
              {opsiTryout.length > 0 ? (
                <FormKlaimEceran refId={trx.ref_id} opsi={opsiTryout} />
              ) : (
                <p className="rounded-control bg-warning-50 px-3 py-2 text-sm text-warning-700">
                  Semua tryout premium sudah aktif di akunmu. Hubungi admin lewat
                  halaman Kontak bila perlu bantuan.
                </p>
              )}
            </Card>
          ))}
        </section>
      ) : null}

      {!adaAkses && pending.length === 0 ? (
        <Card className="flex flex-col items-center gap-3 p-8 text-center">
          <Badge tone="neutral">Belum ada akses</Badge>
          <h2 className="font-display text-lg font-extrabold text-slate-800">
            Belum ada pembelian aktif untuk email ini
          </h2>
          <p className="max-w-md text-sm leading-relaxed text-neutral-600">
            Kalau kamu baru saja membayar di Lynk.id, tunggu sekitar 1–2 menit
            agar pembayaran tercatat, lalu muat ulang status. Pastikan email
            pembayaran sama dengan email akun ini.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <TombolCobaLagi label="Muat ulang status" />
            <TautanTombol href="/dashboard" variant="secondary">
              Ke Dashboard
            </TautanTombol>
            <TautanTombol href="/kontak" variant="secondary">
              Hubungi Kontak
            </TautanTombol>
          </div>
        </Card>
      ) : null}

      <div className="flex flex-wrap gap-2">
        {adaAkses || pending.length > 0 ? (
          <TautanTombol href="/dashboard">Buka Dashboard</TautanTombol>
        ) : null}
        <TautanTombol href="/paket-saya" variant="secondary">
          Paket Saya
        </TautanTombol>
        <TautanTombol href="/riwayat" variant="secondary">
          Riwayat Pengerjaan
        </TautanTombol>
      </div>
    </div>
  );
}
