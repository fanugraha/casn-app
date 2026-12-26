# 2026-12-27 — Polish UI/UX lanjutan

## Konteks
Owner meminta UI/UX disempurnakan setelah audit awal Fase 4–6. Fokus pada konsistensi visual, target sentuh mobile, dan umpan balik status yang jujur tanpa mengganti library/token desain owner.

## Keputusan atau temuan
- **Header publik sadar sesi:** `SitusHeaderSesi` membaca profil di dalam Suspense; pengguna login melihat `Dashboard` (admin: `Panel Admin`), anonim tetap `Masuk`/`Daftar`. Build tetap Partial Prerender.
- **FAQ landing:** padding dipindah ke `summary`; seluruh baris 56px dapat diketuk/diaktifkan keyboard (sebelumnya area klik hanya setinggi teks ~20px).
- **Paket & harga:** landing memakai `DaftarFitur` (ikon centang) dan badge/border gold untuk Paket Lengkap; kartu Paket Lengkap dashboard kini memuat fitur + tanggal aktif dari `pengaturan`.
- **Riwayat jujur akses:** halaman riwayat membaca `akses_eceran` milik sendiri; sesi yang belum berhak mendapat label `Pembahasan terkunci` + ikon gembok, bukan `Buka pembahasan`.
- **Hasil & riwayat:** progress bar skor vs ambang batas mendampingi angka (non-warna tetap lewat teks/angka).
- **Mobile:** form login/daftar langsung terlihat tanpa scroll (heading besar hanya desktop); kontrol CAT mobile disusun ulang (timer + Selesai, tombol Nomor soal lebar penuh); target sentuh nav/footer/filter 40–44px.
- **Aksesibilitas interaksi:** dropdown profil memakai pola disclosure dengan Escape mengembalikan fokus; bottom sheet nomor CAT/pembahasan punya focus trap Tab + fokus kembali ke pemicu; filter memakai `aria-pressed`; pratinjau CAT landing diberi label `role="img"`.

## Alasan
- Pengguna yang sudah login tidak perlu disodori tautan Masuk/Daftar.
- Target sentuh kecil dan janji tombol yang berujung ke halaman terkunci menimbulkan friksi; status harus dapat diprediksi.
- Fokus keyboard yang kembali dan penanda status teks menjaga aksesibilitas tanpa mengandalkan warna.

## Verifikasi
- `npm run lint`, `npm run typecheck`, `npm run build` lolos.
- Browser 390×844 & 1280×900: landing, dashboard, riwayat, transaksi, paket-saya, profil, hasil, pembahasan tanpa overflow dan tanpa target interaktif <32px pada rute peserta yang diuji.
- Uji interaksi: FAQ Enter, Escape dropdown + focus return, filter `aria-pressed`, label terkunci, header anon/peserta/admin, login mobile.

## Langkah berikutnya
- Landing masih memakai `PENGATURAN_CONTOH` untuk harga/tanggal; sambungkan ke `pengaturan` bila owner ingin selalu mengikuti perubahan admin.
- Uji visual CAT langsung dengan sesi berjalan setelah data uji/akun tersedia.
