# 2026-12-20 — Kurasi Navbar, Modal Pembayaran, dan Halaman Error

## Konteks
Owner meminta kurasi ulang UI (navbar, modal konfirmasi pembayaran, error, dll) serta menambahkan yang belum ada.

## Keputusan atau temuan
- Navbar peserta kini punya dropdown profil (`MenuProfilPeserta`) ala kelasxtra-frontend: avatar inisial amber, status paket, tautan Profil Saya, Paket Saya, Riwayat Transaksi, Ubah Password, dan Keluar; tombol Keluar terpisah di header dihapus.
- Fokus keyboard diperbaiki di area gelap (header publik, footer, nav peserta/admin, auth, tombol warning/glass) memakai outline amber-300 yang kontras.
- `Modal` ditingkatkan: tombol Tutup X berlabel, focus trap Tab, Escape, scroll internal, radius 2xl.
- Modal pembayaran Paket Lengkap & 1 Paket Soal: ringkasan pesanan + harga, peringatan email, validasi tautan checkout (pesan jelas + tombol disabled jika belum diatur), tombol "Lanjut bayar Rp…", layout mobile-first.
- Halaman error: `app/error.tsx` global, `app/not-found.tsx` 404 brand, serta pembaruan error peserta/admin (ikon, tombol coba lagi + tautan kembali).
- Halaman menunggu pembayaran dirapikan mengikuti token baru.
- Verifikasi: lint/typecheck/build lolos; dropdown profil & modal diuji di browser (buka modal, ringkasan, peringatan email, tombol bayar, tutup X), halaman 404 baru dicek.

## Alasan
- Konsistensi visual dengan brand maroon/amber dan memberi jalur navigasi/error yang jelas bagi peserta.

## Langkah berikutnya
- Uji ulang visual di mobile setelah konten nyata ada; lanjut integrasi Paket 1 Tryout (entitlement) dan uji transaksi Lynk nyata.
