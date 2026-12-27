# Guard 1 Akun 1 Login

## Tujuan
Satu akun hanya boleh punya satu sesi aktif. Login di perangkat/tab baru mengambil alih sesi; sesi lama otomatis ditolak di server dan diarahkan ke halaman masuk dengan pesan yang jelas.

## Alur
1. Login berhasil (password, daftar langsung masuk, Google/OTP callback, atau verifikasi password lama saat ubah password) → server memanggil RPC `klaim_sesi_aktif()`.
2. RPC menyimpan `session_id` dari klaim JWT (`auth.jwt()->>'session_id'`) ke tabel `sesi_aktif` (satu baris per akun), menimpa sesi lama. Aplikasi juga memanggil `signOut({ scope: "others" })` sebagai lapisan tambahan (best-effort).
3. Setiap request melewati `proxy.ts`: setelah `getUser()`, server memanggil `cek_sesi_aktif()`. Jika `session_id` tidak cocok:
   - cookie sesi lokal dibersihkan,
   - rute terproteksi diarahkan ke `/login?error=sesi-berganti&next=...`.
4. Server component/layout dan server action memanggil `cek_sesi_aktif()` lewat `lib/auth.ts` (`wajibLogin`/`wajibAdmin`) sehingga guard juga berlaku tanpa lewat proxy.
5. RPC penting menolak sesi lama dengan kode `SESI_BERGANTI`: `mulai_tryout`, `simpan_jawaban`, `selesaikan_tryout`, `catat_niat_eceran`, `ubah_nama_sendiri`; `ambil_soal_sesi` dan `lihat_pembahasan` mengembalikan kosong untuk sesi lama.
6. Tab CAT yang sedang terbuka menangani `SESI_BERGANTI`: antrean jawaban berhenti dan pengguna diarahkan ke `/login?error=sesi-berganti`.

## File
- `supabase/migrations/0009_sesi_tunggal.sql` — tabel `sesi_aktif`, RPC `klaim_sesi_aktif`/`cek_sesi_aktif`, dan guard di RPC peserta.
- `lib/sesi-tunggal.ts` — `klaimSesiTunggal` (RPC + revoke sesi lain best-effort).
- `lib/auth.ts` — `bacaProfil` memeriksa sesi aktif; `wajibLogin`/`wajibAdmin` redirect dengan alasan sesi berganti.
- `lib/supabase/middleware.ts` — guard di proxy + pembersihan cookie + redirect.
- `lib/actions/auth.ts`, `app/auth/callback/route.ts`, `lib/actions/profil.ts` — klaim sesi saat login/callback/ubah password.
- `app/(auth)/login/page.tsx` — pesan `sesi-berganti`/`sesi-gagal`.
- `lib/rpc.ts`, `lib/answer-queue.ts`, `components/cat/CatClient.tsx`, `lib/actions/cat.ts`, `lib/actions/pembayaran.ts` — pemetaan & penanganan `SESI_BERGANTI`.
- `types/database.ts` — tipe tabel & RPC baru.

## Keamanan & race condition
- Klaim sesi menimpa baris `(user_id)` yang sama; login terakhir menang. Jika dua login bersamaan, hanya satu `session_id` yang cocok.
- Sesi lama tidak bisa memakai halaman, server action, atau RPC ujian/pembelian/profil setelah digantikan; error dikembalikan ramah tanpa detail teknis.
- Tabel `sesi_aktif` RLS aktif tanpa policy + hak akses dicabut; hanya RPC `security definer` yang bisa membaca/menulis.
- `keluar()` memakai scope `local` agar sesi lama tidak menghapus sesi aktif perangkat baru.
- Sesi sebelum migrasi otomatis diklaim saat request pertama (bila belum ada sesi lain yang mengklaim).
- Batasan: access token JWT lama tetap valid secara kriptografis sampai kedaluwarsa untuk query baca langsung milik sendiri; guard aplikasi & RPC menolak pemakaian normal. Revoke refresh token (`scope: others`) mengurangi risiko perpanjangan sesi.

## Verifikasi
- Migrasi `0009_sesi_tunggal.sql` diterapkan ke remote; `supabase migration list` sinkron.
- Uji SQL dalam transaksi rollback: klaim sesi awal, klaim sesi baru, sesi lama ditolak; `simpan_jawaban`, `mulai_tryout`, `selesaikan_tryout`, `catat_niat_eceran`, `ubah_nama_sendiri` dari sesi lama melempar `SESI_BERGANTI`; `ambil_soal_sesi`/`lihat_pembahasan` kosong.
- `npm run lint`, `npm run typecheck`, `npm run build` lolos.
- Browser: sesi peserta & admin sebelum migrasi tetap aktif setelah auto-klaim; `/login?error=sesi-berganti` menampilkan pesan; pengunjung anonim ke `/dashboard` diarahkan ke `/login?next=/dashboard`.
- Belum diuji manual lintas perangkat nyata dengan dua login akun yang sama (butuh kredensial akun uji).

## Cara uji manual
1. Login akun A di browser 1 → buka `/dashboard`.
2. Login akun yang sama di browser 2 → buka `/dashboard` (berhasil, sesi baru aktif).
3. Kembali ke browser 1 → refresh `/dashboard`: diarahkan ke `/login?error=sesi-berganti`.
4. Di browser 1, jika tab CAT masih terbuka lalu memilih jawaban: muncul redirect ke login; jawaban dari sesi lama tidak tersimpan.
5. Login lagi di browser 1 → browser 2 yang akan ditolak.
6. Logout di browser 1 (scope local) → sesi browser lain tidak ikut terhapus.
