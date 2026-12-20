# Changelog

Format mengikuti [Keep a Changelog](https://keepachangelog.com/id/1.1.0/).

## [Unreleased]

### Security
- CSP produksi tidak lagi memakai `'unsafe-eval'` (hanya di dev); validasi Zod di server action auth; `safeNextPath` mencegah open redirect.
- Webhook Lynk: signature SHA-256 diverifikasi timing-safe **sebelum** filter event; payload divalidasi Zod; log tanpa payload mentah/PII; event diabaikan (200) bila `LYNK_EVENT_SUKSES` belum diatur atau tidak cocok; respons 400/401/405/500 yang jelas.

### Added
- Fase 3 (UI): kartu Paket Lengkap + tombol beli dengan modal email dan pencegahan klik dobel di dashboard; halaman `/menunggu-pembayaran` dengan Realtime `profiles` + fallback polling 5 detik, redirect otomatis saat premium aktif, dan 4 keadaan tampilan.
- Migration `0002_realtime_profiles.sql`: menambahkan `profiles` ke publikasi `supabase_realtime` (sudah diterapkan ke remote).
- `lib/premium.ts` (`apakahPremium` dipakai server & client), `lib/format.ts` (`formatRupiah`), `components/ui-ext/TombolCobaLagi.tsx`.
- Fase 2 — Simulasi CAT: dashboard daftar tryout + kunci premium, halaman CAT (timer server, grid nomor, keyboard, antrean jawaban serial/offline dengan `sessionStorage`, deteksi tab ganda), finalisasi idempoten, halaman hasil skor vs ambang batas, skeleton/error/empty state.
- Fase 1 — Auth & Layout: daftar/login email+password + Google, callback `/auth/callback`, guard `proxy.ts` (peserta wajib login, `/admin` wajib admin), layout peserta dengan badge premium, komponen `Input`.
- Fase 0 — Setup: Next.js 16 (App Router, TS strict), Tailwind v4 + token desain owner, Zod, `@supabase/ssr`.
- `lib/env.ts` validasi env, security headers di `next.config.ts`, `.env.example`.
- Migration `0001_schema.sql` diterapkan ke Supabase + `types/database.ts`.
- Edge Function `lynk-webhook` sudah di-deploy (`--no-verify-jwt`) dengan validasi Zod & event gating; menunggu konfigurasi URL/secret/event aktual owner.
- Dokumentasi: `README.md`, `docs/PROGRESS.md`, `docs/KEPUTUSAN.md`, `docs/IDE.md`, `docs/fitur/webhook-lynk.md`.
