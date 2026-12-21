# 2026-12-21 — Dashboard kartu & navigasi nomor CAT

## Konteks

Umpan balik owner: pilihan paket di dashboard belum berbentuk kartu; di CAT, nomor soal harus scroll halaman sampai bawah untuk mencapai nomor tertentu.

## Keputusan atau temuan

- Dashboard (`app/(peserta)/dashboard/page.tsx`, `components/dashboard/DaftarTryout.tsx`, `components/premium/KartuPaketLengkap.tsx`): Paket Lengkap + tryout menjadi grid kartu `sm:grid-cols-2 xl:grid-cols-3`; kartu vertikal `h-full` dengan tombol aksi full-width di bawah. Skeleton mengikuti bentuk kartu.
- CAT (`components/cat/GridNomor.tsx`, `components/cat/CatClient.tsx`): tata letak mengikuti template `kelasxtra-frontend/src/pages/dashboard/ExamAttempt.jsx` + `components/exam/ProgressBar.jsx`: grid desktop `1fr / 300px`, kartu judul + progress terjawab, kartu soal padding 6–8, opsi `border-2`, sidebar sticky berisi kartu Sisa Waktu (Jam/Menit/Detik), kartu Daftar Soal 5 kolom dengan scroll internal `max-h-[420px]`, legenda 4 status, dan tombol Akhiri Ujian. Tab kategori & input lompat nomor dihapus agar proporsional dengan template; mobile memakai kontrol ringkas di kartu judul + bottom sheet Daftar Soal.
- Tanpa perubahan DB/RPC/keamanan; state filter/lompat hanya lokal di komponen.

## Alasan

- Kartu grid lebih mudah dipindai dan konsisten dengan tampilan katalog.
- Nomor soal harus selalu dapat dijangkau tanpa menggulir halaman; tab + lompat nomor mempercepat navigasi 110 soal.

## Langkah berikutnya

- Uji manual mobile nyata (perangkat fisik) bila diperlukan.


## Review UI/UX lanjutan (2026-12-21)

- Pembahasan (`components/pembahasan/PembahasanClient.tsx`) disamakan dengan template CAT: grid `1fr / 300px`, kartu judul p-6, kartu soal p-6/p-8, opsi `border-2 rounded-xl px-5 py-4`, sidebar kanan sticky berisi Ringkasan (Benar/Salah/Kosong) + Daftar Soal 5 kolom `max-h-[420px] overflow-y-auto` dengan legenda; mobile memakai ringkasan ringkas + bottom sheet Daftar Soal. Filter kategori tetap di kolom kiri.
- `NavPeserta`: padding/teks lebih rapat di mobile (`px-2.5 text-xs`, `sm:px-3.5 sm:text-sm`) sehingga Dashboard, Paket Saya, Riwayat, Transaksi, Profil muat dalam 390px tanpa terpotong.
- Tombol "Akhiri Ujian" di CAT dipertegas (`border-danger-600/30`).
