# 2026-12-20 — Fase 1 Auth & Layout

## Konteks
Lanjutan Fase 0 di `~/Projects/web-tryout-skd`. Branch `fase-1-auth-layout` (Fase 0 sudah di-merge ke `main` lokal).

## Keputusan atau temuan
- Guard sesi di `proxy.ts` (Next 16 mengganti `middleware.ts` → `proxy.ts`), fungsi di `lib/supabase/middleware.ts`.
- `export const instant = false` untuk route yang membaca sesi/query; `new Date()` di `lib/auth.ts` setelah `connection()` supaya tidak dianggap prerender.
- CAPTCHA ditunda oleh owner (belum pilih Turnstile/hCaptcha); Google login kode siap, owner isi Client ID/Secret di dashboard Supabase.
- Supabase menolak domain `example.com` (`email_address_invalid`) → pesan ramah ditambahkan.
- Signup via UI kena rate limit email bawaan Supabase (2/jam) saat uji; trigger `profiles` sudah terbukti via user buatan admin API.

## Alasan
- AGENTS.md mewajibkan cek sesi & role di server; proxy + layout ganda.

## Langkah berikutnya
- Owner: isi Google OAuth di dashboard (langkah di README), pertimbangkan SMTP kustom.
- Uji ulang tanda tangan/email setelah SMTP/kuota tersedia.
- Push branch belum bisa (belum ada remote git).
