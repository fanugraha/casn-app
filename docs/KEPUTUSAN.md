# KEPUTUSAN

| Tanggal | Keputusan | Alasan |
|---|---|---|
| 2026-12-20 | Library UI = Tailwind CSS v4 + token desain owner dari proyek sebelumnya (warna brand, sukses, bahaya, peringatan, netral, animasi) di `app/globals.css`; komponen dasar React di `components/ui-ext/` | Owner minta pakai library yang sudah dipakai di proyek sebelumnya. Proyek React+Tailwind owner (kelasxtra-frontend, karyaalamjogja) memakai sistem token ini; library Kx di monorepo berbasis Vue sehingga tidak bisa dipakai di Next.js. |
| 2026-12-20 | CSP Fase 0: `script-src` masih `'unsafe-inline' 'unsafe-eval'`; CSP berbasis nonce dipindah ke Fase 1 lewat middleware | Next.js App Router menyisipkan script inline; nonce butuh middleware yang baru dibuat di Fase 1. |
| 2026-12-20 | Project Supabase baru: ref `yaguspdyxggdhbowjcop` (org `gqsrmjsgzgxbtkqpaiea`, region ap-southeast-1) | Pilihan owner; MCP Supabase Forbidden sehingga pakai Supabase CLI yang sudah login. |
| 2026-12-20 | `NEXT_PUBLIC_LYNK_CHECKOUT_URL` sementara diisi `https://lynk.id/` di `.env.local` | Owner belum memberi link checkout Lynk; ganti saat Fase 3. |
