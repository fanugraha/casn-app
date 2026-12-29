# Webhook Lynk

## Tujuan
Menerima notifikasi pembayaran Lynk.id dan mengaktifkan premium lewat RPC `proses_pembayaran` (idempoten via `ref_id` unik).

## File
- `supabase/functions/lynk-webhook/index.ts` — handler Edge Function (Zod + verifikasi signature timing-safe).
- `supabase/migrations/0001_schema.sql` — `proses_pembayaran`, `transaksi`, `terapkan_transaksi_pending`, trigger daftar.
- `supabase/migrations/0002_realtime_profiles.sql` — `profiles` masuk publikasi `supabase_realtime` untuk halaman menunggu pembayaran.

## Alur
1. `POST` → cek `LYNK_MERCHANT_KEY` ada (tidak ada → 500).
2. Parse JSON (rusak/bukan objek → 400), ambil field dengan fallback path lama:
   - `event` / `event_name` / `data.event`
   - `refId` / `data.refId`
   - `message_id` / `data.message_id`
   - `grandTotal` / `data.grandTotal` / `amount` / `data.amount`
   - `email` / `data.customer.email` / `data.email`
3. Verifikasi `X-Lynk-Signature` = SHA-256(`amountRaw` + `refId` + `messageId` + `LYNK_MERCHANT_KEY`) dengan perbandingan timing-safe. Salah/kosong → **401**.
4. Validasi nama event dengan Zod (`1–100` karakter). Kosong/tidak valid → **400**.
5. Bila `LYNK_EVENT_SUKSES` kosong atau nama event berbeda → catat nama event + `refId` + daftar keys (tanpa nilai/PII) lalu balas **200** `{"ok":true,"ignored":"..."}` tanpa menyentuh DB.
6. Validasi payload dengan Zod (`refId`, `messageId`, nominal angka ≥ 0, email/ kosong). Gagal → **400**.
7. Panggil `proses_pembayaran` → status: `diterapkan` · `menunggu_daftar` · `menunggu_pilih_tryout` · `perlu_cek` · `duplikat`.
   - Produk ditentukan DB dari nominal: `>= harga_paket` → Paket Lengkap; `>= harga_eceran` (dan `< harga_paket`) → Eceran. Eceran dengan niat beli website (`pesanan_eceran`) langsung diterapkan; eceran tanpa niat disimpan `pending_user` tanpa `tryout_id` agar pembeli memilih tryout di `/aktivasi` (`menunggu_pilih_tryout` bila email terdaftar / `menunggu_daftar` bila belum). Nominal kurang/email kosong → `perlu_cek`.
8. Respons: **200** = diproses/diabaikan, **400** = payload/event tidak valid, **401** = signature salah, **500** = secret kosong / RPC gagal (Lynk boleh kirim ulang).

## Keamanan & race condition
- `LYNK_MERCHANT_KEY` hanya di Supabase secrets; tidak pernah di client, log, atau commit.
- Signature diverifikasi timing-safe **sebelum** filter event/payload; tanpa signature valid tidak ada event yang diproses maupun diabaikan sebagai sukses.
- Zod memvalidasi bentuk payload sebelum RPC; angka dinormalisasi sebelum disimpan.
- Log hanya `eventName`, `refId`, status, dan nama keys; payload mentah tidak dicetak (tetap disimpan DB untuk audit sesuai skema).
- Event gating fail-closed: transaksi tidak pernah dikreditkan selama `LYNK_EVENT_SUKSES` belum diatur.
- Dobel kirim webhook / bersamaan daftar akun: ditangani DB (`ref_id` unik, `on conflict do nothing`, `terapkan_transaksi_pending`). Tidak ada logika premium di sisi Next.js.

## Status setup (Fase 3)
- [x] Kode handler siap di `supabase/functions/lynk-webhook/index.ts` (Zod, signature timing-safe, event gating, log aman)
- [x] Deploy: `supabase functions deploy lynk-webhook --no-verify-jwt` (status ACTIVE, versi 11 per 2026-12-27)
- [x] Owner isi URL webhook di dashboard Lynk: `https://yaguspdyxggdhbowjcop.supabase.co/functions/v1/lynk-webhook` (bukti tidak langsung: event `payment.received` dari Lynk tercatat di `transaksi` pada 2026-12-20 07:50 UTC)
- [x] `supabase secrets set LYNK_MERCHANT_KEY=...` — nama secret ada dan digest cocok dengan key dari owner (diverifikasi 2026-12-27)
- [x] Owner klik **Test URL** → `POST {"event":"test_event"}` dibalas 200 `{"ok":true,"test":true}`; event pembayaran sukses tercatat `payment.received`
- [x] `supabase secrets set LYNK_EVENT_SUKSES=payment.received` — digest secret cocok dengan SHA-256 `payment.received` (diverifikasi 2026-12-27)
- [ ] Transaksi uji **uang nyata** → status `diterapkan`, premium aktif; kembalikan harga setelah selesai. Simulasi webhook bertanda tangan sah (2026-12-27): Paket Lengkap Rp69.000 → `menunggu_daftar` (email uji belum terdaftar), kirim ulang → `duplikat`, eceran Rp5.000 tanpa niat beli → `perlu_cek`; baris uji dihapus kembali.

## Hasil pengamatan payload Lynk
- Nama event pembayaran sukses: `payment.received` (top-level `event`)
- Path field aktual:
  - `refId` → `data.message_data.refId`
  - `message_id` → `data.message_id`
  - `grandTotal` → `data.message_data.totals.grandTotal` (string angka; `customerPay` tidak ada di payload aktual sehingga handler memakai `grandTotal`)
  - `email` → `data.message_data.customer.email`
  - `items` → `data.message_data.items` (array; item pertama dipakai fallback nominal)
- Signature: `X-Lynk-Signature` = SHA-256(`grandTotal` + `refId` + `message_id` + `LYNK_MERCHANT_KEY`) — cocok dengan simulasi bertanda tangan sah.

## Verifikasi checkout 2026-12-27
- Dashboard peserta (non-premium) menerima 2 URL checkout dari env:
  - Paket Lengkap: `https://lynk.id/kelasxtraofficial/lZjBp7B` — halaman Lynk menampilkan produk **Paket Lengkap Tryout SKD CPNS Rp69.000** (harga coret Rp150.000).
  - 1 Paket Soal: `https://lynk.id/kelasxtraofficial/m7zr4dmedvy8` — halaman Lynk menampilkan produk **Paket 1 Tryout SKD CPNS — 110 Soal + Pembahasan Rp5.000** (harga coret Rp15.000).
- Kedua halaman Lynk dapat dibuka (Cloudflare memblokir `curl` biasa; lolos di browser). Pastikan nilai env yang sama juga diisi di Vercel production.
- Catatan: pembelian **eceran** harus dimulai dari tombol website agar `pesanan_eceran` (niat beli) tercatat; bayar langsung dari Lynk untuk eceran akan berstatus `perlu_cek` dan diterapkan manual admin.

## Verifikasi kontrak HTTP (2026-12-20)
Dengan secret uji sementara (sudah dihapus kembali; endpoint kembali 500 tanpa secret):
- Signature palsu → **401**
- Signature valid, `LYNK_EVENT_SUKSES` belum diatur → **200** `{"ok":true,"ignored":"uji"}` (tidak menyentuh DB)
- Signature valid, field event kosong → **400**
- JSON rusak → **400**
- `GET` → **405**
- Secret kosong → **500**

## Verifikasi ulang 2026-12-27
- `POST {"event":"test_event"}` tanpa signature → **200** `{"ok":true,"test":true}`
- Payload pembayaran dengan signature palsu → **401**
- Payload bertanda tangan sah event `payment.received` (secret sudah lengkap) → **200** diproses sesuai status DB; duplikat `ref_id` → `duplikat`.

## Cara uji
1. Tanda tangan palsu → harus 401.
2. Kirim payload sama 2x → respons kedua `duplikat`, premium tidak bertambah 2x.
3. Transaksi tes dengan email yang sama → premium aktif; email belum terdaftar → `menunggu_daftar`, aktif otomatis setelah daftar.
4. Transaksi tes dengan email berbeda dari akun → tidak mengaktifkan akun tersebut; admin menanganinya lewat menu transaksi (`perlu_cek`).
