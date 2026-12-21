# 2026-12-20 — Integrasi Fase 4 (Riwayat & Pembahasan)

## Konteks
Setelah setup Lynk webhook, Auth URL, Google login, dan Storage bucket, integrasi backend dimulai dari Fase 4.

## Keputusan atau temuan
- `/riwayat` sekarang membaca `sesi_tryout` milik user (hanya selesai), judul tryout, dan ambang batas dari `pengaturan`; `RiwayatClient` menerima `ambangBatas` nyata.
- `/pembahasan/[sesiId]`: guard premium di server (`PembahasanTerkunci` untuk non-premium) + RPC `lihat_pembahasan` via `rpcLihatPembahasan` (Zod), mapping ke UI, watermark email, sesi belum selesai diarahkan ke `/tryout/[sesiId]`.
- Gambar soal/opsi via signed URL belum diaktifkan (bucket `soal` sudah ada; data gambar belum ada).
- Verifikasi: lint/typecheck lolos; akun uji non-premium melihat empty state riwayat dan layar terkunci pembahasan.

## Alasan
- Pembahasan adalah aset berbayar: pengecekan harus di server + RPC, bukan hanya sembunyikan UI.

## Langkah berikutnya
- Implementasi signed URL gambar pembahasan bila gambar dipakai.
- Lanjut integrasi Fase 5 (admin) dan Paket 1 Tryout + manajemen soal.
