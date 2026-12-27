# Halaman `sudah-bayar` — Panduan Pasca-Pembayaran Lynk

## Tujuan
Mengurangi kebingungan pembeli yang datang dari Lynk.id: menjelaskan bahwa Lynk tidak membuatkan password website, dan akses harus dibuka dengan **email yang sama** seperti saat membayar.

## Isi & alur
- Route publik `/sudah-bayar`.
- Header ringkas: "Sudah bayar di Lynk.id? Ini langkah berikutnya".
- 3 langkah: cek email pembayaran, masuk/daftar dengan email sama (termasuk Google), buka dashboard.
- Kotak peringatan: email harus sama; kalau berbeda hubungi `Kontak` dengan email akun + Ref ID.
- Catatan khusus **1 Paket Soal**: harus mulai dari dashboard agar tryout pilihan tercatat; jika sudah terlanjur bayar langsung di Lynk, admin mencocokkan manual via `Kontak` + Ref ID.
- Tombol: `Masuk ke akun` → `/login?next=/dashboard`; `Daftar dengan email yang sama` → `/daftar?next=/dashboard`; tautan `Buka dashboard`.

## Titik masuk
- Banner `InfoLynk` di halaman `/login` dan `/daftar`: "Baru bayar di Lynk.id? Masuk atau daftar dengan email yang sama... Baca panduan".
- Catatan di bagian harga landing: tautan `Sudah bayar di Lynk? Lihat panduan`.
- Footer bagian Akun: `Bantuan Pembayaran` → `/sudah-bayar`.
- **Owner perlu mengatur URL redirect setelah pembayaran di produk Lynk.id ke `https://<domain-produksi>/sudah-bayar`** (atau mencantumkan tautan ini di deskripsi produk).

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
