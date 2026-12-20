# Changelog

Format mengikuti [Keep a Changelog](https://keepachangelog.com/id/1.1.0/).

## [Unreleased]

### Security
- CSP produksi tidak lagi memakai `'unsafe-eval'` (hanya di dev); validasi Zod di server action auth; `safeNextPath` mencegah open redirect.

### Added
- Fase 2 — Simulasi CAT: dashboard daftar tryout + kunci premium, halaman CAT (timer server, grid nomor, keyboard, antrean jawaban serial/offline dengan `sessionStorage`, deteksi tab ganda), finalisasi idempoten, halaman hasil skor vs ambang batas, skeleton/error/empty state.
- Fase 1 — Auth & Layout: daftar/login email+password + Google, callback `/auth/callback`, guard `proxy.ts` (peserta wajib login, `/admin` wajib admin), layout peserta dengan badge premium, komponen `Input`.
- Fase 0 — Setup: Next.js 16 (App Router, TS strict), Tailwind v4 + token desain owner, Zod, `@supabase/ssr`.
- `lib/env.ts` validasi env, security headers di `next.config.ts`, `.env.example`.
- Migration `0001_schema.sql` diterapkan ke Supabase + `types/database.ts`.
- Edge Function `lynk-webhook` (kode disiapkan, deploy di Fase 3).
- Dokumentasi: `README.md`, `docs/PROGRESS.md`, `docs/KEPUTUSAN.md`, `docs/IDE.md`, `docs/fitur/webhook-lynk.md`.
