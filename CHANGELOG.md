# Changelog

Format mengikuti [Keep a Changelog](https://keepachangelog.com/id/1.1.0/).

## [Unreleased]

### Added
- Fase 0 — Setup: Next.js 16 (App Router, TS strict), Tailwind v4 + token desain owner, Zod, `@supabase/ssr`.
- `lib/env.ts` validasi env, security headers di `next.config.ts`, `.env.example`.
- Migration `0001_schema.sql` diterapkan ke Supabase + `types/database.ts`.
- Edge Function `lynk-webhook` (kode disiapkan, deploy di Fase 3).
- Dokumentasi: `README.md`, `docs/PROGRESS.md`, `docs/KEPUTUSAN.md`, `docs/IDE.md`, `docs/fitur/webhook-lynk.md`.
