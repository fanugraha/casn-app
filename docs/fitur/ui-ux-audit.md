# Kurasi UI/UX (Tahap UI)

## Ringkasan riset
Rujukan yang dipakai saat meninjau ulang UI Fase 4–6:
- W3C WCAG 2.2 & WCAG2Mobile (2025): target sentuh minimal 24px (disarankan 44px untuk kontrol utama), fokus keyboard terlihat, kontras teks 4.5:1, error form punya ringkasan + pesan inline, status tidak hanya lewat warna.
- Pedoman exam runner modern: header sticky berisi timer & progres, option card dengan border + isian + teks status, grid nomor punya penanda non-warna (ring untuk soal aktif, titik untuk ragu), fokus pindah sesuai aksi, skip link ke soal.
- Pedoman admin dashboard: tabel untuk memindai — kolom pertama mengidentifikasi record, filter & jumlah hasil terlihat, empty state menjelaskan penyebab + aksi reset, error ringkas dan bisa dipulihkan, modal mengembalikan fokus.
- Gaya form: validasi saat submit, ringkasan error di atas form + fokus otomatis, pesan error terhubung ke field (`aria-describedby`), nilai tidak dihapus saat gagal.

## Perubahan yang diterapkan
### Fondasi & aksesibilitas
- `app/globals.css`: outline fokus keyboard konsisten untuk link/tombol/summary/input, `scroll-padding-top` untuk anchor, `summary` marker, kelas `.skip-link`.
- `app/layout.tsx`: skip link "Lewati ke konten utama" di awal halaman; `id="konten-utama"` ditambahkan di `<main>` layout peserta, admin, publik, dan landing.
- Target sentuh header publik & tombol utama dinaikkan (`h-10`/`h-11`).

### Navigasi
- `components/peserta/NavPeserta.tsx` + `app/(peserta)/layout.tsx`: header peserta dua baris di mobile agar logo, badge, keluar, dan tab Dashboard/Riwayat tidak berdesakan; tab aktif memakai pill.
- `components/public/SitusHeader.tsx`: menu Fitur/Alur/Harga/FAQ kini tersedia di mobile (baris scroll horizontal) dan desktop; tombol Masuk/Daftar 40px.
- `components/admin/AdminNav.tsx`: tetap scroll horizontal di mobile dengan pill aktif.

### Landing
- CTA paket (`Coba gratis` & `Daftar & pilih Paket Lengkap`) mengarah ke `/daftar?next=/dashboard` agar setelah daftar langsung ke dashboard.
- Tanggal akhir premium diambil dari data (`formatTanggal`) bukan hardcode.
- Nomor langkah dekoratif pakai `text-brand-500` + `aria-hidden`.

### Data & tabel admin
- Tabel transaksi (dashboard & halaman transaksi): urutan kolom Email → Status → Nominal → Ref ID → Waktu → Aksi agar record langsung teridentifikasi.
- Tabel bank soal: Pertanyaan → Kategori → Sub topik → Kunci → Status → Diubah → Aksi.
- Jumlah hasil filter diberi `aria-live="polite"`; empty state tetap menyediakan reset.

### Form
- `components/ui-ext/RingkasanGalat.tsx`: ringkasan error di atas form, `role="alert"`, fokus otomatis.
- Dipakai di `FormSoal`, `FormPengaturan`, `FormKontak`; error spesifik tetap inline di field (Input/Textarea `aria-describedby`).
- `FormKontak`: pesan error nama/email/pesan dipetakan ke field masing-masing.

### Pembahasan & CAT
- `PembahasanClient`: grup filter berlabel, memilih nomor di mobile langsung menutup panel grid, live region menyebut nomor & status soal.
- `GridNomor`: penanda titik non-warna untuk soal ragu + label aria tetap.
- `CatClient`: panel nomor mobile bisa ditutup dengan Escape dan fokus awal ke tombol Tutup.

## Verifikasi
- `npm run lint`, `npm run typecheck`, `npm run build` lolos.
- Browser mobile 390×844: 16 rute baru dicek tanpa overflow horizontal & tanpa error halaman.
- Skip link terlihat saat Tab pertama; ringkasan error form soal & kontak terfokus/berfungsi; error inline kontak tampil.
- Smoke test interaksi sebelumnya (filter riwayat/pembahasan, import, terapkan manual, pengaturan, buat tryout, validasi form) tetap lolos.

## Catatan integrasi
- Saat integrasi backend, pertahankan pola ini: error summary + field errors, status teks + warna, filter/URL state, modal focus return, serta guard premium pembahasan.

## Kurasi lanjutan (2026-12-27)
Fokus: konsistensi visual, target sentuh mobile, dan umpan balik status yang jujur.

### Perubahan
- **Header publik:** `SitusHeaderSesi` membaca profil lewat Suspense; pengguna login melihat tombol `Dashboard` (atau `Panel Admin`), pengunjung anonim tetap `Masuk`/`Daftar`. Logo, menu, dan tombol naik ke 40px.
- **Landing:** pratinjau CAT diberi `role="img"` + label deskriptif; daftar fitur tiap paket memakai `DaftarFitur` (ikon centang); badge/border Paket Lengkap memakai token gold; bar komposisi memakai grid proporsional 30/35/45; FAQ dipindah padding-nya ke `summary` sehingga seluruh baris (56px) bisa diketuk, jawaban tetap di dalam kartu.
- **Auth mobile:** heading besar disembunyikan di layar kecil sehingga form login/daftar terlihat sebelum lipatan; logo tetap tampil.
- **Dashboard & Paket Saya:** kartu Paket Lengkap membaca `harga_paket` + `premium_berlaku_sampai` sekaligus, menampilkan 3 poin fitur dan tanggal aktif; skeleton disesuaikan.
- **Riwayat & hasil:** halaman riwayat membaca `akses_eceran` milik sendiri (atau status premium) untuk menentukan label tombol `Pembahasan terkunci` + ikon gembok; skor tiap kategori menampilkan progress bar terhadap ambang batas (disertai angka); heading diseragamkan memakai `font-display`.
- **Navigasi & fokus:** dropdown profil memakai pola disclosure (bukan `role=menu`) dengan `aria-controls`, Escape mengembalikan fokus ke tombol, item menu 44px; bottom sheet daftar nomor di CAT dan pembahasan memiliki focus trap Tab + fokus kembali ke tombol pemicu; filter riwayat/transaksi admin memakai `aria-pressed` (bukan tab tanpa panel); tombol `Lihat semua` admin, tautan footer, nav peserta/admin, dan kontrol mobile CAT dinaikkan target sentuhnya.
- **CAT mobile:** kartu judul disusun vertikal di layar kecil, timer + tombol `Selesai` satu baris, tombol `Nomor soal` lebar penuh; warna timer mengikuti aturan yang sama dengan sidebar (kuning ≤5 menit, merah ≤1 menit).
- **Konsistensi halaman:** halaman legal/kontak memakai heading `font-display` + warna brand; tombol aksi utama diseragamkan tinggi 44px.

### Verifikasi
- `npm run lint`, `npm run typecheck`, `npm run build` lolos.
- Browser 390×844 & 1280×900 pada landing, dashboard, riwayat, transaksi, paket-saya, profil, hasil, pembahasan: tanpa overflow horizontal dan tanpa target interaktif di bawah 32px pada rute peserta yang diuji.
- Uji interaksi: FAQ terbuka via keyboard Enter, menu profil tertutup dengan Escape + fokus kembali, filter riwayat `aria-pressed`, 3 label `Pembahasan terkunci` tampil untuk akun non-premium.
- Header publik diverifikasi untuk anon (`Masuk`/`Daftar`), peserta (`Dashboard`), dan admin (`Panel Admin`); form login mobile tampil tanpa scroll.

### Catatan lanjutan
- Harga & tanggal di landing masih memakai `PENGATURAN_CONTOH` (statis) — perlu dihubungkan ke `pengaturan` bila owner ingin landing selalu mengikuti perubahan admin.
- CAT perlu uji visual langsung dengan sesi berjalan (akun peserta + tryout) setelah data uji tersedia.
