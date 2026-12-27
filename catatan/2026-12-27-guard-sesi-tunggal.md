# 2026-12-27 — Guard 1 akun 1 login

## Konteks
Owner bertanya apakah satu akun dibatasi satu login, lalu meminta guard dipasang.

## Keputusan atau temuan
- Guard memakai tabel `sesi_aktif` (satu baris per akun berisi `session_id` dari klaim JWT Supabase), RPC `klaim_sesi_aktif()` saat login/callback/ubah password, dan `cek_sesi_aktif()` saat pengecekan.
- Login terakhir menimpa sesi aktif; sesi lama ditolak di proxy, `lib/auth.ts`, dan RPC penting (`mulai_tryout`, `simpan_jawaban`, `selesaikan_tryout`, `catat_niat_eceran`, `ubah_nama_sendiri`) dengan kode `SESI_BERGANTI`; `ambil_soal_sesi`/`lihat_pembahasan` mengembalikan kosong.
- CAT yang masih terbuka menghentikan antrean jawaban dan redirect ke `/login?error=sesi-berganti` saat menerima `SESI_BERGANTI`.
- `keluar` memakai scope `local` agar logout di perangkat lama tidak ikut mematikan sesi aktif baru; `signOut({scope:"others"})` dipanggil best-effort saat klaim.
- Sesi lama sebelum migrasi otomatis diklaim saat request pertama; tabel `sesi_aktif` RLS aktif tanpa akses langsung.

## Alasan
- Guard harus di server/DB agar tidak bisa dilewati dengan menyembunyikan UI atau memanggil RPC langsung.
- Menyimpan `session_id` (bukan sekadar timestamp) membuat perbandingan deterministik dan tahan dua login bersamaan.

## Langkah berikutnya
- Uji manual lintas perangkat nyata dengan dua login akun yang sama (butuh kredensial akun uji); hingga itu, verifikasi baru lewat uji SQL rollback + build/browser satu sesi.
