# 2026-12-20 — Integrasi Fase 5 (bagian 3: Transaksi, User, Dashboard Admin)

## Konteks
Melanjutkan integrasi admin setelah Bank Soal/Import/Pengaturan dan Tryout/Penyusun.

## Keputusan atau temuan
- Transaksi: daftar nyata dari `transaksi`, langganan Realtime `postgres_changes` + fallback polling 15 detik, status koneksi ditampilkan; tombol terapkan manual memanggil RPC `terapkan_transaksi_manual` dengan anti dobel proses, memperbarui UI + `revalidatePath`.
- User: `profiles` + hitungan `sesi_tryout` per user.
- Dashboard admin: hitungan soal total/siap, tryout, peserta & premium (via `premium_sampai > now`), transaksi perlu cek, transaksi/pendapatan bulan berjalan (transaksi diterapkan), 4 transaksi terbaru.
- Migration `0006` + RPC transaksi manual sudah teruji; verifikasi UI: transaksi uji masuk otomatis via Realtime, terapkan manual berhasil mengubah status di DB; user & dashboard nyata; data uji transaksi dibersihkan.
- Lint/typecheck/build lolos.

## Alasan
- Admin perlu melihat pembayaran masuk tanpa refresh dan memulihkan transaksi perlu cek dengan aman/idempoten.

## Langkah berikutnya
- Upload gambar soal ke Storage `soal` + signed URL, dukung Excel `.xlsx`, Paket 1 Tryout entitlement (migration akses + RPC + webhook), uji alur penuh CAT + pembayaran, deploy Vercel.
