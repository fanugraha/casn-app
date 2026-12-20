# KEPUTUSAN

| Tanggal | Keputusan | Alasan |
|---|---|---|
| 2026-12-20 | Library UI = Tailwind CSS v4 + token desain owner dari proyek sebelumnya (warna brand, sukses, bahaya, peringatan, netral, animasi) di `app/globals.css`; komponen dasar React di `components/ui-ext/` | Owner minta pakai library yang sudah dipakai di proyek sebelumnya. Proyek React+Tailwind owner (kelasxtra-frontend, karyaalamjogja) memakai sistem token ini; library Kx di monorepo berbasis Vue sehingga tidak bisa dipakai di Next.js. |
| 2026-12-20 | CSP Fase 0: `script-src` masih `'unsafe-inline' 'unsafe-eval'`; CSP berbasis nonce dipindah ke Fase 1 lewat middleware | Next.js App Router menyisipkan script inline; nonce butuh middleware yang baru dibuat di Fase 1. |
| 2026-12-20 | Project Supabase baru: ref `yaguspdyxggdhbowjcop` (org `gqsrmjsgzgxbtkqpaiea`, region ap-southeast-1) | Pilihan owner; MCP Supabase Forbidden sehingga pakai Supabase CLI yang sudah login. |
| 2026-12-20 | `NEXT_PUBLIC_LYNK_CHECKOUT_URL` sementara diisi `https://lynk.id/` di `.env.local` | Owner belum memberi link checkout Lynk; ganti saat Fase 3. |
| 2026-12-20 | Guard auth memakai `proxy.ts` (bukan `middleware.ts`) | Next.js 16 men-deprecate `middleware` dan mengganti namanya jadi `proxy`; API sama. `lib/supabase/middleware.ts` tetap dipakai sebagai nama modul. |
| 2026-12-20 | Halaman/route yang membaca sesi memakai `export const instant = false`; `new Date()` hanya setelah `connection()` | Cache Components Next 16 memblokir data runtime di luar Suspense saat prerender; rute auth harus menunggu cek sesi di server (bukan streaming shell). Halaman data (dashboard dkk.) akan pakai Suspense saat ada data nyata. |
| 2026-12-20 | CAPTCHA ditunda sesuai keputusan owner | Belum ada penyedia (Turnstile/hCaptcha) yang dipilih; jangan aktifkan di dashboard sebelum widget kode ditambahkan. |
| 2026-12-20 | CSP: `'unsafe-eval'` hanya di dev; `'unsafe-inline'` masih dipakai | `next dev` butuh eval; CSP nonce belum diterapkan (menyusul, catatan audit Fase 6). |
| 2026-12-20 | Antrean jawaban serial per sesi: gabung per `soalId` (coalesce), retry backoff 1–15 detik, jeda saat offline + lanjut saat `online`, simpan di `sessionStorage` | Klik cepat hanya mengirim jawaban terakhir; offline/refresh tidak menghilangkan jawaban; server tetap sumber kebenaran. |
| 2026-12-20 | Halaman tryout & hasil memakai Suspense; sesi kedaluwarsa difinalisasi di server via `selesaikan_tryout` sebelum render | Timer habis tetap menutup sesi walau browser ditutup; halaman data punya skeleton + streaming. |
| 2026-12-20 | Webhook Lynk: signature timing-safe diverifikasi sebelum filter event; bila `LYNK_EVENT_SUKSES` kosong atau event tidak cocok → 200 ignored tanpa menyentuh DB | Fail-closed: transaksi tidak aktif saat konfigurasi event belum benar; Test URL tetap dibalas 200 dan nama event/keys tercatat di log. |
| 2026-12-20 | Realtime `profiles` lewat migration `0002_realtime_profiles.sql` + fallback polling 5 detik, cek ulang saat tab kembali fokus | Realtime bisa terputus; polling menjaga status premium tetap terdeteksi. RLS "profil sendiri" tetap membatasi data. |
| 2026-12-20 | Cek premium dipisah ke `lib/premium.ts` (`apakahPremium`); checkout URL divalidasi http/https di client | Dipakai server & client tanpa duplikasi; mencegah skema URL berbahaya saat membuka checkout. |
