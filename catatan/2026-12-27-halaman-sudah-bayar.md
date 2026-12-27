# 2026-12-27 — Halaman panduan setelah bayar Lynk

## Konteks
Owner khawatir pembeli yang datang dari Lynk.id tidak paham bahwa mereka harus masuk/daftar di website memakai email yang sama seperti saat membayar (Lynk tidak membuat password website).

## Keputusan / perubahan
- Tambah route publik statis `/sudah-bayar` berisi 3 langkah + peringatan email harus sama + catatan khusus eceran + tombol Masuk/Daftar dengan `next=/dashboard`.
- Tambah banner `InfoLynk` di `/login` dan `/daftar`, tautan footer `Bantuan Pembayaran`, dan tautan di catatan harga landing.
- Halaman tidak menyentuh DB/auth; tidak mengubah pembayaran/webhook.
- Owner perlu mengatur redirect setelah pembayaran di produk Lynk ke `/sudah-bayar` (URL absolut domain produksi) atau menaruh tautannya di deskripsi produk.

## Alasan
- Panduan harus terlihat di titik kebingungan: setelah pembayaran (redirect Lynk) dan saat akan login/daftar.
- Eceran tetap harus dimulai dari dashboard agar tryout pilihan tercatat; jika sudah dibayar langsung di Lynk, admin mencocokkan manual.

## Langkah berikutnya
- Owner memasang redirect Lynk → `/sudah-bayar`.
- Uji transaksi nyata: bayar → redirect → login/daftar email sama → premium aktif.
