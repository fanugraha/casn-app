# Halaman `sudah-bayar` — Panduan Pasca-Pembayaran Lynk

## Tujuan
Mengurangi kebingungan pembeli yang datang dari Lynk.id: menjelaskan bahwa Lynk tidak membuatkan password website, dan akses harus dibuka dengan **email yang sama** seperti saat membayar.

## Isi & alur
- Route publik `/sudah-bayar`.
- Header ringkas: "Sudah bayar di Lynk.id? Ini langkah berikutnya".
- 3 langkah: cek email pembayaran; aktifkan dengan Google atau Email + Ref ID di `/aktivasi`; buka dashboard.
- Kotak peringatan: email harus sama; Ref ID rahasia; kalau berbeda hubungi `Kontak` dengan email akun + Ref ID.
- Catatan khusus **1 Paket Soal**: setelah aktivasi langsung bisa pilih 1 tryout di `/aktivasi`; alternatif memilih dari dashboard sebelum membayar.
- Tombol: `Aktivasi tanpa password` → `/aktivasi`; `Masuk dengan password` → `/login?next=/dashboard`; tautan daftar dengan email sama.

## Titik masuk
- Banner `InfoLynk` di `/login` dan `/daftar` → `/aktivasi`.
- Catatan di bagian harga landing → `/aktivasi`.
- Footer bagian Akun: `Aktivasi Pembelian Lynk` → `/aktivasi`; `Bantuan Pembayaran` → `/sudah-bayar`.
- **Owner perlu mengatur URL redirect setelah pembayaran di produk Lynk.id ke `https://<domain-produksi>/aktivasi`.**

## File
- `app/(public)/sudah-bayar/page.tsx` — halaman statis (tidak menyentuh DB/auth).
- `components/auth/InfoLynk.tsx` — banner untuk halaman auth.
- `app/(auth)/login/page.tsx`, `app/(auth)/daftar/page.tsx` — pasang banner.
- `components/public/SitusFooter.tsx`, `app/page.tsx` — tautan masuk.

## Keamanan & race condition
- Halaman statis tanpa query/aksi; tidak ada data pengguna yang dibaca atau ditulis.
- Tidak mengubah logika pembayaran, webhook, atau guard sesi.
- Tombol `Masuk`/`Daftar` memakai `next=/dashboard` yang sudah divalidasi `safeNextPath` di server.

## Verifikasi
- `npm run lint`, `npm run typecheck`, `npm run build` lolos.
- Browser anon 390px & 1280px: `/sudah-bayar` tampil tanpa overflow; tombol mengarah ke login/daftar dengan `next=/dashboard`; banner tampil di login/daftar; tautan footer & landing berfungsi.
- Uji manual alur nyata: setelah owner memasang redirect Lynk ke `/sudah-bayar`, lakukan pembelian uji dan pastikan pengguna mendarat di halaman panduan.
