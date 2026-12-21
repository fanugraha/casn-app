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
7. Panggil `proses_pembayaran` → status: `diterapkan` · `menunggu_daftar` · `perlu_cek` · `duplikat`.
   - Produk ditentukan DB dari nominal: `>= harga_paket` → Paket Lengkap; `>= harga_eceran` (dan `< harga_paket`) → Eceran. Eceran dicocokkan dengan niat beli aktif (`pesanan_eceran`) peserta; bila tidak ada niat yang cocok → `perlu_cek`.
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
- [x] Deploy: `supabase functions deploy lynk-webhook --no-verify-jwt` (status ACTIVE)
- [ ] Owner isi URL webhook di dashboard Lynk: `https://yaguspdyxggdhbowjcop.supabase.co/functions/v1/lynk-webhook`
- [ ] `supabase secrets set LYNK_MERCHANT_KEY=<key>` (owner kirim key lewat kanal aman; jangan tulis di file/commit)
- [ ] Owner klik **Test URL** di dashboard Lynk → cek *Webhook History* + log Edge Function → catat nama event & struktur payload di bawah
- [ ] `supabase secrets set LYNK_EVENT_SUKSES=<nama event>` + sesuaikan path field di handler bila berbeda, lalu deploy ulang
- [ ] Transaksi uji nyata → status `diterapkan`, premium aktif; kembalikan harga setelah selesai

## Hasil pengamatan payload Lynk
- Nama event pembayaran sukses: _belum diisi_
- Path field aktual: _belum diisi_

## Verifikasi kontrak HTTP (2026-12-20)
Dengan secret uji sementara (sudah dihapus kembali; endpoint kembali 500 tanpa secret):
- Signature palsu → **401**
- Signature valid, `LYNK_EVENT_SUKSES` belum diatur → **200** `{"ok":true,"ignored":"uji"}` (tidak menyentuh DB)
- Signature valid, field event kosong → **400**
- JSON rusak → **400**
- `GET` → **405**
- Secret kosong → **500**

## Cara uji
1. Tanda tangan palsu → harus 401.
2. Kirim payload sama 2x → respons kedua `duplikat`, premium tidak bertambah 2x.
3. Transaksi tes dengan email yang sama → premium aktif; email belum terdaftar → `menunggu_daftar`, aktif otomatis setelah daftar.
4. Transaksi tes dengan email berbeda dari akun → tidak mengaktifkan akun tersebut; admin menanganinya lewat menu transaksi (`perlu_cek`).
