# Web Tryout SKD CPNS

Simulasi CAT SKD CPNS: 1 tryout gratis + 1 paket berbayar **Paket Lengkap** (sekali bayar, aktif sampai tanggal tetap) via Lynk.id.

Baca `AGENTS.md` sebelum menulis kode.

## Stack

| Bagian | Pilihan |
|---|---|
| Web | Next.js 16 (App Router) + TypeScript strict |
| Styling | Tailwind CSS v4 + token desain owner (`app/globals.css`) |
| Validasi | Zod |
| DB & Auth | Supabase (`@supabase/ssr`) |
| Webhook | Supabase Edge Function (Deno) |
| Deploy | Vercel + Supabase |

## Setup

```bash
npm install
cp .env.example .env.local   # isi nilainya
npm run dev
```

Environment wajib (divalidasi Zod di `lib/env.ts`, app gagal start bila kosong):

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
NEXT_PUBLIC_LYNK_CHECKOUT_URL=
NEXT_PUBLIC_LYNK_CHECKOUT_URL_SATUAN=   # opsional sementara: link Lynk Paket Eceran Rp5.000
```

Server-only (wajib untuk klaim Email + Ref ID di `/aktivasi`; **jangan** pakai awalan `NEXT_PUBLIC_`):

```
SUPABASE_SERVICE_ROLE_KEY=
```

Secret Supabase Edge Function (hanya di Supabase, jangan di file/commit):

```bash
supabase secrets set LYNK_MERCHANT_KEY=<merchant key Lynk>
supabase secrets set LYNK_EVENT_SUKSES=<nama event pembayaran sukses>
```

## Perintah

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Jalankan lokal |
| `npm run lint` | ESLint |
| `npm run typecheck` | Cek tipe TypeScript |
| `npm run build` | Build produksi |

## Database

- Skema & RLS & RPC: `supabase/migrations/0001_schema.sql` (sumber kebenaran; perubahan = migration baru).
- Realtime status premium: `supabase/migrations/0002_realtime_profiles.sql` (`profiles` masuk publikasi `supabase_realtime`).
- Terapkan: `supabase link --project-ref <ref>` lalu `supabase db push`.
- Generate tipe: `supabase gen types typescript --project-id <ref> --schema public > types/database.ts`.

### Data dummy (4 paket tryout)

- `node scripts/generate-dummy-soal.mjs` — buat ulang `dummy-soal/paket-1..4.csv` (110 soal per paket: TWK 30, TIU 35, TKP 45) + `seed.json`. Cocok untuk menguji menu Import Soal di admin.
- `SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node scripts/seed-dummy-soal.mjs` — seed 4 tryout (Paket 1 gratis, Paket 2–4 premium) ke Supabase. Idempoten: hanya menghapus data bertanda `sumber = 'Dummy internal'`.
- Passing grade & penilaian mengikuti `pengaturan.ambang_batas` (TWK 65, TIU 80, TKP 166) dan skema `opsi_soal.nilai` (TWK/TIU benar 5, TKP 1–5).

## Struktur

```
app/
  (public)/        landing, login, daftar, syarat, refund, kontak
  (peserta)/       dashboard, tryout/[sesiId], hasil/[sesiId], pembahasan/[sesiId], riwayat, menunggu-pembayaran
  admin/           soal, tryout, transaksi, user, pengaturan
components/ui-ext/ komponen tambahan mengikuti token desain owner
lib/auth.ts        ambilProfil, wajibLogin, wajibAdmin, sedangPremium
lib/actions/auth.ts server action masuk/daftar/Google/keluar
lib/env.ts         validasi env (Zod)
proxy.ts           guard route + refresh sesi (nama baru middleware di Next 16)
types/database.ts  hasil `supabase gen types`
supabase/          migrations/, functions/lynk-webhook/
docs/              PROGRESS.md, KEPUTUSAN.md, IDE.md, fitur/
```

## Auth (setelan dashboard Supabase)

Buka Supabase Dashboard → Authentication:

1. **URL Configuration** → Site URL: `http://localhost:3000` (ganti ke domain produksi saat deploy). Redirect URLs: tambahkan `http://localhost:3000/auth/callback` dan `https://<domain>/auth/callback`.
2. **Providers → Email**: aktif (default). Konfirmasi email default aktif → butuh SMTP kustom untuk produksi (limit email bawaan 2/jam).
3. **Providers → Google** (opsional, kode sudah siap):
   - Google Cloud Console → APIs & Services → Credentials → Create Credentials → OAuth client ID → Web application.
   - Authorized redirect URI: `https://yaguspdyxggdhbowjcop.supabase.co/auth/v1/callback`.
   - Salin Client ID & Client Secret ke Supabase → Authentication → Providers → Google → Enable → Save.
4. **Rate Limits**: biarkan aktif (default). Bisa diperketat di Authentication → Rate Limits.
5. **CAPTCHA**: **belum dipakai** (ditunda owner). Jangan aktifkan CAPTCHA di dashboard sebelum widget + `captchaToken` ditambahkan ke kode, karena login/daftar akan ditolak.

## Deploy webhook Lynk (Fase 3)

```bash
supabase secrets set LYNK_MERCHANT_KEY=<merchant key Lynk>
supabase secrets set LYNK_EVENT_SUKSES=<nama event pembayaran sukses>
supabase functions deploy lynk-webhook --no-verify-jwt
```

Pasang URL `https://<project-ref>.supabase.co/functions/v1/lynk-webhook` di Lynk → Settings → Integrations → Webhook. Bila `LYNK_MERCHANT_KEY` kosong, webhook membalas 500. Bila `LYNK_EVENT_SUKSES` kosong atau nama event tidak cocok, webhook membalas 200 `ignored` tanpa memproses transaksi. Detail di `docs/fitur/webhook-lynk.md` dan `docs/fitur/pembayaran-lynk.md`.

`NEXT_PUBLIC_LYNK_CHECKOUT_URL` harus diisi link checkout Lynk Paket Lengkap yang asli (bukan placeholder `https://lynk.id/`), lalu restart/deploy ulang web. `NEXT_PUBLIC_LYNK_CHECKOUT_URL_SATUAN` diisi link Lynk terpisah untuk Paket Eceran Rp5.000; bila kosong, tombol eceran menampilkan pesan belum diatur. Detail model eceran di `docs/fitur/paket-eceran.md`.
