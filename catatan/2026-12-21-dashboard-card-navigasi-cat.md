# 2026-12-21 — Dashboard kartu & navigasi nomor CAT

## Konteks

Umpan balik owner: pilihan paket di dashboard belum berbentuk kartu; di CAT, nomor soal harus scroll halaman sampai bawah untuk mencapai nomor tertentu.

## Keputusan atau temuan

- Dashboard (`app/(peserta)/dashboard/page.tsx`, `components/dashboard/DaftarTryout.tsx`, `components/premium/KartuPaketLengkap.tsx`): Paket Lengkap + tryout menjadi grid kartu `sm:grid-cols-2 xl:grid-cols-3`; kartu vertikal `h-full` dengan tombol aksi full-width di bawah. Skeleton mengikuti bentuk kartu.
- CAT (`components/cat/GridNomor.tsx`, `components/cat/CatClient.tsx`): panel nomor desktop sticky `top-28`; area grid dibuat scroll sendiri dengan tinggi maksimum tetap 420px (`max-h-[420px] overflow-y-auto overscroll-contain`, mengikuti pola `ProgressBar` di `kelasxtra-frontend`) sehingga kartu selalu utuh di layar. Ditambah tab kategori Semua/TWK/TIU/TKP, input lompat nomor (validasi 1–110), dan bottom sheet mobile ber-layout flex dengan scroll internal.
- Tanpa perubahan DB/RPC/keamanan; state filter/lompat hanya lokal di komponen.

## Alasan

- Kartu grid lebih mudah dipindai dan konsisten dengan tampilan katalog.
- Nomor soal harus selalu dapat dijangkau tanpa menggulir halaman; tab + lompat nomor mempercepat navigasi 110 soal.

## Langkah berikutnya

- Uji manual mobile nyata (perangkat fisik) bila diperlukan.
