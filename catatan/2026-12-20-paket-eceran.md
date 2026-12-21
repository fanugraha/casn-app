# 2026-12-20 — Model bisnis & Integrasi Paket Eceran

## Konteks
Owner menambah model bisnis: beli soal eceran 1 paket soal Rp5.000 (1 tryout premium + pembahasan, berlaku sampai tanggal akhir akses). UI selesai lebih dulu; integrasi backend/DB dilakukan setelahnya.

## Keputusan atau temuan
- Owner mengonfirmasi: 1 paket eceran = 1 tryout premium (110 soal) + pembahasan tryout tersebut; berlaku sampai tanggal akhir akses; bayar lewat link Lynk terpisah Rp5.000.
- Model bisnis jadi 3 pilihan: Gratis (1 tryout), Eceran Rp5.000/1 tryout, Paket Lengkap Rp69.000 (semua tryout) — harga dari pengaturan.
- **Integrasi selesai 2026-12-20** (migration `0008_paket_eceran.sql`, sudah diterapkan ke remote):
  - `transaksi.jenis` + `tryout_id`; tabel `akses_eceran` (RLS baca sendiri, Realtime) dan `pesanan_eceran` (niat beli, satu aktif per peserta).
  - RPC `catat_niat_eceran` dipanggil server action sebelum checkout; `proses_pembayaran` mengklasifikasikan produk dari nominal dan mencocokkan eceran dengan niat aktif; ambigu → `perlu_cek`.
  - `mulai_tryout` & `lihat_pembahasan` menerima `akses_eceran`; dashboard, halaman menunggu, halaman hasil/pembahasan, paket-saya, riwayat/status transaksi, dan admin transaksi diperbarui.
  - Pembahasan/premium tetap sumber kebenaran server/DB; RLS + uji SQL 38 skenario (rollback) lolos; lint/typecheck/build lolos.
- Env opsional `NEXT_PUBLIC_LYNK_CHECKOUT_URL_SATUAN` sudah ada; bila kosong modal menampilkan pesan belum diatur.
- Batasan: karena link Lynk generik tidak membawa ID tryout, niat beli adalah penentu tryout. Bila peserta membuka checkout tryout lain sebelum membayar yang pertama, pembayaran dapat tercatat untuk tryout terbaru; kasus ambigu tetap `perlu_cek` dan bisa diterapkan admin manual.

## Alasan
- Memberi pilihan harga lebih rendah untuk peserta yang hanya butuh satu tryout tanpa mengubah hak akses Paket Lengkap.
- Niat beli 1 aktif per peserta membuat pencocokan webhook deterministik tanpa perlu membuat link Lynk per tryout.

## Langkah berikutnya
- Owner membuat link Lynk eceran Rp5.000 dan mengisi `NEXT_PUBLIC_LYNK_CHECKOUT_URL_SATUAN`.
- Uji transaksi Lynk eceran nyata: bayar → halaman menunggu → akses aktif → kerjakan → pembahasan; dobel kirim webhook; transaksi ambigu di admin.
- Uji manual browser mobile untuk alur eceran setelah env terisi.
