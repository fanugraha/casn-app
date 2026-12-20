# 2026-12-20 — Fase 3 Pembayaran Lynk

## Konteks
Lanjutan Fase 2 di `~/Projects/web-tryout-skd`, branch `fase-3-pembayaran-lynk` dari `main`.

## Keputusan atau temuan
- Checkout: tombol beli membuka modal "Bayar pakai email yang sama: {email}" lalu checkout Lynk; anti klik dobel pakai ref guard + tombol loading/disabled; fallback lokasi yang sama bila popup diblokir.
- Halaman `/menunggu-pembayaran`: Realtime `postgres_changes` UPDATE `profiles` (filter `id` user) + polling 5 detik + cek saat fokus/visibility; redirect `/dashboard` + refresh saat `premium_sampai > sekarang`. Server me-redirect jika sudah premium.
- Cek premium dipisah ke `lib/premium.ts` agar dipakai server (`lib/auth.ts`) dan client; harga paket divalidasi Zod (`lib/validation/pembayaran.ts`).
- Migration `0002_realtime_profiles.sql`: masukkan `profiles` ke publikasi `supabase_realtime` (sudah diterapkan ke remote; migration list lokal/remote sama-sama 0002).
- Webhook: tambah Zod (event, refId, messageId, jumlah, email), verifikasi signature SHA-256 timing-safe sebelum filter event, log tanpa payload mentah (hanya eventName/refId/status/keys), fail-closed saat `LYNK_EVENT_SUKSES` belum diatur/event tidak cocok (200 ignored tanpa DB), 400 untuk payload/event invalid, 500 saat secret kosong/RPC gagal. Sudah di-deploy `--no-verify-jwt`.
- Uji kontrak HTTP remote (secret uji sementara lalu dihapus): signature palsu 401, event valid belum diatur 200 ignored, event kosong 400, JSON rusak 400, GET 405, tanpa secret 500. `apakahPremium` 5 uji Node lolos. Lint/typecheck/build lolos.

## Alasan
- AGENTS bagian 4 (webhook aman, signature timing-safe, validasi Zod, tanpa log sensitif) dan bagian 5 (klik dobel, race webhook/premium, Realtime + fallback).
- Database tetap sumber kebenaran status premium; webhook tidak memproses transaksi bila nama event sukses belum dikonfirmasi, untuk mencegah aktivasi tak sengaja.

## Langkah berikutnya
- Owner: isi `NEXT_PUBLIC_LYNK_CHECKOUT_URL` asli, pasang URL webhook di dashboard Lynk, kirim/isi `LYNK_MERCHANT_KEY`, klik Test URL → catat nama event & path payload.
- Agent setelah data owner: set `LYNK_EVENT_SUKSES`, sesuaikan path payload bila perlu, deploy ulang, transaksi uji nyata → verifikasi premium, dobel kirim, bayar-dulu-daftar, kickoff Vercel.
- Uji manual browser alur UI (butuh akun peserta + link checkout asli).
- Remote git belum ada; commit/merge menunggu persetujuan owner.
