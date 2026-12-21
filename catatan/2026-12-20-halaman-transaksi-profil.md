# 2026-12-20 — Halaman Riwayat Transaksi, Status, Profil, Ubah Password, Paket Saya

## Konteks
Owner meminta menambahkan halaman relevan dari repo `kelasxtra-frontend` (riwayat transaksi, status, dll) dengan tampilan yang sudah diselaraskan.

## Keputusan atau temuan
- Halaman baru (peserta): `/transaksi` (riwayat + filter + statistik), `/transaksi/[refId]` (status dengan stepper, Realtime UPDATE + polling 5 detik berhenti setelah final/10 menit), `/profil`, `/profil/password`, `/paket-saya`; menu NavPeserta diperbarui.
- Migration `0007_peserta_transaksi_profil.sql`: RLS policy `transaksi sendiri` (user_id atau email akun) + RPC `ubah_nama_sendiri` agar peserta tidak bisa mengubah role/premium lewat update profil.
- Ubah password memverifikasi password lama via `signInWithPassword` sebelum `updateUser`.
- Status peserta dipetakan: `diterapkan` = Berhasil/Aktif, `pending_user` = Menunggu Verifikasi, `perlu_cek` = Sedang Dicek.
- Verifikasi: lint/typecheck/build lolos; uji UI riwayat 2 transaksi uji, status final & polling, simpan profil, password lama salah ditolak; data uji dibersihkan.

## Alasan
- Transaksi dan status pembayaran perlu terlihat jelas oleh peserta; RLS + cek server mencegah peserta melihat transaksi akun lain.

## Langkah berikutnya
- Integrasi Paket 1 Tryout (entitlement per tryout) agar status/riwayat paket ikut menampilkan akses 1 tryout; upload gambar Storage/signed URL; Excel; uji transaksi Lynk nyata; deploy.
