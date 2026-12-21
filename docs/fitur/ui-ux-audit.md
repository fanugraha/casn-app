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
