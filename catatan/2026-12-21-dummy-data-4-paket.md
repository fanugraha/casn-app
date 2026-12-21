# 2026-12-21 — Data dummy 4 paket tryout SKD

## Konteks

Database remote kosong (0 soal, 0 tryout). Dibuat data dummy untuk menguji dashboard, CAT, pembahasan, dan penilaian.

## Keputusan atau temuan

- Generator deterministik `scripts/generate-dummy-soal.mjs` menghasilkan 4 paket × 110 soal (TWK 30, TIU 35, TKP 45) = 440 soal unik, masing-masing dengan 5 opsi dan pembahasan.
- Paket 1 `gratis = true`, Paket 2–4 `gratis = false`; durasi 100 menit; urutan 1–4.
- Output CSV di `dummy-soal/paket-1..4.csv` (format import admin, kolom tambahan `level` dan `sumber`) dan `dummy-soal/seed.json`.
- Seeder `scripts/seed-dummy-soal.mjs` memakai service role (lewat env, tidak disimpan) dan menandai semua soal dengan `sumber = 'Dummy internal'`; seed ulang hanya menghapus data bertanda tersebut dan menolak jika sudah ada sesi/jawaban peserta.
- Passing grade tetap dari `pengaturan.ambang_batas`: TWK 65, TIU 80, TKP 166. Penilaian: TWK/TIU tepat satu opsi bernilai 5 (lain 0), TKP tiap opsi 1–5.
- Uji skor via SQL dalam transaksi rollback: semua opsi bernilai 5 → TWK 150, TIU 175, TKP 225, total 550, lulus `true`.

## Alasan

- Data dummy diperlukan untuk menguji alur penuh sebelum rilis tanpa menunggu bank soal asli.
- Penandaan `sumber` membuat data dummy mudah dibersihkan dan dibedakan dari soal asli.

## Langkah berikutnya

- Uji UI dengan akun peserta (kerjakan Paket 1 gratis) dan admin (import CSV, susun tryout).
- Ganti/hapus data dummy sebelum rilis produksi.

## Hasil uji browser (2026-12-21)

- Login `uji.peserta.skd@example.com` (password sementara direset ke `UjiCoba2026!`) → dashboard menampilkan 4 paket (Paket 1 gratis, Paket 2–4 premium/eceran).
- Mulai Paket 1 → CAT 110 soal, timer jalan, pilih opsi tersimpan, Selesai → modal konfirmasi → halaman hasil (skor 5, ambang batas TWK 65/TIU 80/TKP 166 tampil).
- Semua 110 soal pembahasan dipindai: simbol `×`, `÷`, `²`, `°`, `−`, `%`, `Rp` terbaca benar, tanpa karakter rusak (`�`/mojibake). Cek 390px tidak overflow.
- Halaman `/dashboard`, `/riwayat`, `/paket-saya`, `/profil`, `/profil/password`, `/transaksi` status 200 tanpa error; konsol browser 0 error/0 warning.
- Premium sementara untuk uji pembahasan sudah dikembalikan ke `NULL`; sesi uji Paket 1 tertinggal di akun uji.
