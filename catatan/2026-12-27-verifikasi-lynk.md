# 2026-12-27 — Verifikasi pembayaran Lynk

## Konteks
Owner minta memastikan pembelian lewat Lynk.id sudah benar-benar tersambung.

## Temuan
- **Checkout dari website:** dua URL env terverifikasi dari props halaman dashboard peserta:
  - Paket Lengkap `https://lynk.id/kelasxtraofficial/lZjBp7B` → produk Lynk tampil Rp69.000 (coret Rp150.000).
  - 1 Paket Soal `https://lynk.id/kelasxtraofficial/m7zr4dmedvy8` → produk Lynk tampil Rp5.000 (coret Rp15.000).
  - Keduanya cocok dengan `pengaturan.harga_paket=69000`, `harga_eceran=5000`, `premium_berlaku_sampai=31 Mei 2027`.
- **Webhook:** fungsi `lynk-webhook` ACTIVE; secret `LYNK_MERCHANT_KEY` cocok dengan key owner; `LYNK_EVENT_SUKSES` cocok dengan SHA-256 `payment.received`; `POST test_event` 200; signature palsu 401.
- **Payload aktual Lynk** (dari transaksi 20 Des 2026): `event=payment.received`, `data.message_data.refId`, `data.message_id`, `data.message_data.totals.grandTotal`, `data.message_data.customer.email`; tidak ada `customerPay` sehingga handler memakai `grandTotal`.
- **Simulasi webhook bertanda tangan sah:** Paket Lengkap 69000 + email tak terdaftar → `menunggu_daftar`; kirim ulang ref sama → `duplikat`; eceran 5000 tanpa niat beli → `perlu_cek`. Baris uji dihapus kembali; tidak ada data uji tersisa.
- Ada 1 transaksi lama `perlu_cek` Paket Lengkap nominal 25.000 dari uji webhook 20 Des (dibiarkan; bukan bagian dari pengujian ini).

## Alasan / aturan yang dikonfirmasi
- Pembayaran eceran harus dimulai dari tombol website agar `pesanan_eceran` (niat beli) tercatat; bayar langsung di Lynk untuk eceran akan `perlu_cek` dan diterapkan manual admin.
- Paket Lengkap yang dibayar dengan email belum terdaftar disimpan `pending_user` dan aktif otomatis saat daftar dengan email sama.

## Langkah berikutnya
- Transaksi uji **uang nyata** (owner) untuk memastikan aktivasi otomatis end-to-end, lalu kembalikan harga bila diturunkan.
- Pastikan env checkout di Vercel production sama dengan `.env.local` yang terverifikasi.
- Uji langsung dari Lynk untuk Paket Lengkap dengan email akun terdaftar.
