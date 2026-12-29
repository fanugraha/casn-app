# Aktivasi Pembelian Lynk (Pintu 2)

## Tujuan
Pembeli yang membayar langsung di Lynk.id tidak perlu tahu password/daftar lebih dulu. Mereka masuk lewat **satu pintu khusus** `/aktivasi`: masukkan email pembayaran → terima tautan aktivasi (magic link/OTP via Supabase Auth) → otomatis login & klaim akses. Tersedia juga tombol **Lanjut dengan Google** (email harus sama).

## Dua pintu masuk
1. **Pintu web (lama):** Daftar/Masuk → pilih paket di dashboard → bayar di Lynk → kembali ke halaman menunggu. Pembeli sudah login sehingga tidak perlu aktivasi ulang.
2. **Pintu Lynk (`/aktivasi`):**
   - Anonim: isi email yang dipakai saat membayar → `signInWithOtp` mengirim tautan ke `/auth/callback?next=/aktivasi`; setelah tautan diklik, sesi dibuat + diklaim (`klaim_sesi_aktif`), lalu diarahkan kembali ke `/aktivasi`.
   - Atau klik `Lanjut dengan Google` (pakai `masukGoogle` dengan `next=/aktivasi`).
   - Halaman `/aktivasi` saat sudah login menampilkan status: Paket Lengkap aktif, daftar 1 Paket Soal aktif, atau pembayaran eceran yang menunggu pilihan tryout.
   - Bila ada transaksi eceran `pending_user` tanpa `tryout_id`, tampil form pilih tryout + tombol **Aktifkan tryout ini** → RPC `klaim_eceran_pending`.
   - Bila belum ada pembelian: pesan "tunggu 1–2 menit lalu muat ulang status" + tombol muat ulang, ke Dashboard, dan Kontak.

## Perubahan database (migration `0010_aktivasi_lynk.sql`)
- `proses_pembayaran`: eceran (nominal ≥ harga eceran dan < harga paket) yang **tidak punya niat beli website** tidak lagi `perlu_cek`; disimpan `status = pending_user, jenis = eceran, tryout_id = null` dan mengembalikan `menunggu_pilih_tryout` (terdaftar) atau `menunggu_daftar` (email belum terdaftar). Eceran dengan niat beli tetap `diterapkan` otomatis.
- `terapkan_transaksi_pending` (tidak diubah): eceran tanpa `tryout_id` dibiarkan `pending_user` untuk dipilih saat aktivasi; Paket Lengkap tetap diterapkan otomatis.
- RPC baru `klaim_eceran_pending(p_ref_id, p_tryout_id)` (authenticated, security definer):
  - cek login + `cek_sesi_aktif()` (`SESI_BERGANTI` ditolak);
  - kunci baris transaksi, pastikan email transaksi = email akun (`BUKAN_MILIK_ANDA` bila beda);
  - pastikan `jenis = eceran`, `status = pending_user`, `tryout_id is null`;
  - tryout harus aktif & non-gratis; tolak bila sudah punya akses aktif (`SUDAH_AKSES`);
  - isi `akses_eceran` + update transaksi jadi `diterapkan`, `user_id`, `tryout_id`, `diterapkan_at`; idempoten (`duplikat` untuk tryout sama, `SUDAH_DITERAPKAN` untuk tryout lain).

## File
- `app/(public)/aktivasi/page.tsx` — halaman Pintu 2 (anonim & sudah login).
- `components/auth/FormAktivasi.tsx` — form email (magic link) + Google.
- `components/aktivasi/FormKlaimEceran.tsx` — pilih tryout & klaim eceran.
- `lib/actions/aktivasi.ts` — `kirimTautanAktivasi`, `klaimEceranPending`.
- `components/auth/InfoLynk.tsx`, `app/(public)/sudah-bayar/page.tsx`, `components/public/SitusFooter.tsx`, `app/page.tsx` — tautan/CTA diarahkan ke `/aktivasi`.
- `supabase/migrations/0010_aktivasi_lynk.sql`, `types/database.ts`.

## Keamanan & race condition
- Magic link membuktikan kepemilikan email; tidak ada password yang dikirim/dibuat otomatis. Tautan hanya berlaku untuk email yang dituju, ditangani Supabase Auth; callback memvalidasi `next` dengan `safeNextPath` dan mengklaim sesi tunggal.
- Pesan pengiriman tautan generik (tidak mengonfirmasi apakah email terdaftar) untuk mengurangi enumerasi.
- Klaim eceran memakai `FOR UPDATE` + cek email akun + status; dua tab/klik bersamaan hanya satu yang berhasil, yang lain `duplikat`/`SUDAH_DITERAPKAN`/`SUDAH_AKSES`.
- Tryout gratis tidak bisa diklaim dengan paket eceran; satu transaksi eceran hanya untuk satu tryout.
- Email rate limit Supabase tetap berlaku; untuk produksi ramai disarankan SMTP kustom (Resend/Brevo/dll.) karena batas email bawaan kecil.

## Verifikasi (2026-12-29)
- Migration `0010` diterapkan ke remote; uji SQL dalam transaksi rollback lolos: eceran langsung → `menunggu_pilih_tryout` + `pending_user` tanpa tryout; klaim pemilik → `diterapkan` + akses eceran + transaksi update; klaim ulang tryout sama → `duplikat`; tryout lain → `SUDAH_DITERAPKAN`; user lain → `BUKAN_MILIK_ANDA`; tryout gratis → `TRYOUT_TIDAK_ADA`; tryout sudah dimiliki → `SUDAH_AKSES`; sesi lama → `SESI_BERGANTI`.
- Build produksi lokal lolos lint/typecheck/build.
- Browser: `/aktivasi` anonim 390px tampil tanpa overflow; email invalid → "Format email tidak valid"; tombol Google mengarah ke `accounts.google.com`; peserta login dengan transaksi eceran pending melihat pilihan tryout → klik Aktifkan → halaman menampilkan `Paket 1 Tryout aktif`, dashboard menampilkan badge `1 Paket Soal`; data uji dihapus & baseline dipulihkan.
- Belum diuji: klik tautan magic link nyata dari inbox email (butuh akses inbox/SMTP) dan login Google end-to-end.

## Cara uji manual
1. Beli langsung di Lynk.id dengan email yang belum/tidak lewat website (Paket Lengkap atau 1 Paket Soal).
2. Buka `/aktivasi` (atau klik redirect Lynk) → masukkan email pembayaran → cek inbox/Spam → klik tautan aktivasi.
3. Untuk Paket Lengkap: `/aktivasi` menampilkan Paket Lengkap aktif → Buka Dashboard.
4. Untuk 1 Paket Soal: `/aktivasi` meminta pilih satu tryout → klik Aktifkan → dashboard menampilkan badge `1 Paket Soal`; coba mulai tryout tersebut dan buka pembahasan setelah selesai.
5. Coba juga tombol **Lanjut dengan Google** dengan email Google yang sama dengan email pembayaran.
