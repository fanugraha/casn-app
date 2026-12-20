# Webhook Lynk

## Tujuan
Menerima notifikasi pembayaran Lynk.id dan mengaktifkan premium lewat RPC `proses_pembayaran` (idempoten via `ref_id` unik).

## File
- `supabase/functions/lynk-webhook/index.ts` — handler Edge Function.
- `supabase/migrations/0001_schema.sql` — `proses_pembayaran`, `transaksi`, `terapkan_transaksi_pending`.

## Alur
1. Lynk POST payload pembayaran sukses → verifikasi `X-Lynk-Signature` = SHA-256(`grandTotal` + `refId` + `message_id` + `LYNK_MERCHANT_KEY`) dengan perbandingan timing-safe.
2. Event selain `LYNK_EVENT_SUKSES` → dicatat & dibalas 200 (ignored).
3. Panggil `proses_pembayaran` → status: `diterapkan` · `menunggu_daftar` · `perlu_cek` · `duplikat`.
4. Respons: 200 = diproses/diabaikan, 401 = signature salah, 500 = gagal (Lynk kirim ulang).

## Keamanan & race condition
- `LYNK_MERCHANT_KEY` hanya di Supabase secrets; tidak pernah di client/log.
- Signature diverifikasi timing-safe; tolak 401 jika tidak cocok.
- Dobel kirim webhook / bersamaan daftar akun: ditangani DB (`ref_id` unik, `on conflict do nothing`, `terapkan_transaksi_pending`). Tidak ada logika premium di sisi Next.js.

## Status setup (Fase 3)
- [x] Kode handler siap di `supabase/functions/lynk-webhook/index.ts`
- [ ] Deploy: `supabase functions deploy lynk-webhook --no-verify-jwt`
- [ ] Owner isi URL webhook di dashboard Lynk
- [ ] `supabase secrets set LYNK_MERCHANT_KEY=<key>`
- [ ] Owner klik Test URL → catat nama event & struktur payload di bawah
- [ ] `supabase secrets set LYNK_EVENT_SUKSES=<nama event>`, sesuaikan path field
- [ ] Transaksi uji nyata → status `diterapkan`, kembalikan harga

## Hasil pengamatan payload Lynk
- Nama event pembayaran sukses: _belum diisi_
- Path field aktual: _belum diisi_

## Cara uji
1. Tanda tangan palsu → harus 401.
2. Kirim payload sama 2x → respons kedua `duplikat`, premium tidak bertambah 2x.
3. Transaksi tes dengan email yang sama → premium aktif; email belum terdaftar → `menunggu_daftar`, aktif otomatis setelah daftar.
