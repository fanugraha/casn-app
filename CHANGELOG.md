# Changelog

Format mengikuti [Keep a Changelog](https://keepachangelog.com/id/1.1.0/).

## [Unreleased]

### Security
- CSP produksi tidak lagi memakai `'unsafe-eval'` (hanya di dev); validasi Zod di server action auth; `safeNextPath` mencegah open redirect.
- Webhook Lynk: signature SHA-256 diverifikasi timing-safe **sebelum** filter event; payload divalidasi Zod; log tanpa payload mentah/PII; event diabaikan (200) bila `LYNK_EVENT_SUKSES` belum diatur atau tidak cocok; respons 400/401/405/500 yang jelas.

### Changed
- Verifikasi Lynk (2026-12-27): URL checkout Paket Lengkap Rp69.000 & 1 Paket Soal Rp5.000 aktif; webhook `payment.received` terverifikasi lewat payload aktual + simulasi bertanda tangan sah (Paket Lengkap → `menunggu_daftar`, duplikat → `duplikat`, eceran tanpa niat → `perlu_cek`); struktur payload dicatat di `docs/fitur/webhook-lynk.md`. Transaksi uang nyata belum dilakukan.
- Review UI/UX: halaman Pembahasan diselaraskan dengan tata letak CAT (kartu judul, kartu soal padding besar, opsi `border-2`, sidebar kanan Ringkasan + Daftar Soal scroll 420px, bottom sheet Daftar Soal di mobile); menu navigasi peserta mobile dirapatkan agar kelima menu muat tanpa terpotong; tombol Akhiri Ujian CAT dipertegas.
- CAT disesuaikan dengan template `kelasxtra-frontend` (`ExamAttempt` + `ProgressBar`): grid 1fr/300px, kartu judul + progress terjawab, kartu soal padding besar, opsi jawaban `border-2`, kartu Sisa Waktu (Jam/Menit/Detik), kartu Daftar Soal 5 kolom scroll 420px + legenda 4 status, tombol Akhiri Ujian di sidebar; mobile memakai kontrol ringkas di kartu judul + bottom sheet Daftar Soal.
- Dashboard peserta: Paket Lengkap dan daftar tryout ditampilkan sebagai grid kartu responsif (1/2/3 kolom) dengan tombol aksi di bawah kartu.
- CAT: panel nomor soal tetap dalam layar (sticky) dengan scroll internal, tab filter kategori (Semua/TWK/TIU/TKP), dan input lompat ke nomor; bottom sheet mobile memakai tab + lompat nomor yang sama.
- Kurasi UI lanjutan: navbar peserta dengan dropdown profil (avatar inisial, status paket, tautan Profil/Paket/Transaksi/Ubah Password/Keluar), fokus keyboard amber di area gelap, modal aksesibel (tombol Tutup, focus trap, Escape), modal konfirmasi pembayaran dirapikan (ringkasan pesanan, peringatan email, validasi tautan checkout, tombol "Lanjut bayar Rp…"), halaman error global/peserta/admin + halaman 404 baru bernuansa brand.
- Tampilan diselaraskan dengan `fanugraha/kelasxtra-frontend`: token warna maroon + amber/slate/gold (senada "Al Faiz"), font display Plus Jakarta Sans, navbar/footer maroon gelap dengan aksen amber, hero landing maroon + CTA amber, kartu rounded-2xl, login/daftar split-screen maroon (`app/(auth)`), header peserta/admin gelap dengan nav amber, tombol varian `warning`/`glass`/`amber`.
- Integrasi Fase 5 (bagian 3): halaman admin Transaksi memakai data nyata + Realtime `transaksi` (fallback polling 15 detik) + tombol terapkan manual via RPC; halaman User membaca `profiles` + jumlah sesi; dashboard admin menghitung statistik & transaksi terbaru dari DB.
- Integrasi Fase 5 (bagian 2): halaman Tryout + Penyusun Soal memakai data nyata; pembuatan tryout draf, RPC atomik `admin_simpan_susunan_tryout` (migration `0006`: konflik `updated_at`, soal harus Siap, unik lintas paket, batas komposisi, aktivasi wajib 110 soal).
- Integrasi Fase 5 (bagian 1): Bank Soal CRUD Supabase + validasi Zod + konflik `updated_at`, Import CSV tervalidasi + laporan baris gagal, Pengaturan tersimpan ke DB; migration `0005_manajemen_soal.sql` (metadata soal, unique `tryout_soal(soal_id)`, realtime transaksi, `harga_eceran`, RPC `terapkan_transaksi_manual`, policy baca gambar); `types/database.ts` diperbarui.
- Integrasi Fase 4: `/riwayat` membaca `sesi_tryout` + `pengaturan.ambang_batas`; `/pembahasan/[sesiId]` memakai RPC `lihat_pembahasan` (validasi Zod) dan mengunci non-premium di server (`PembahasanTerkunci`); gambar via signed URL belum diaktifkan.
- Audit **Impeccable** (`npx impeccable detect`, desktop + mobile 390px): 0 temuan setelah perbaikan — font utama diganti Source Sans 3, kontras badge netral & grid pratinjau diperbaiki, teks 10px dinaikkan, kicker/eyebrow & tile nomor di landing dihapus, `text-wrap: balance/pretty`, nested card `/refund` diratakan, `instant=false` di rute dinamis admin. Detail: `docs/fitur/impeccable-audit.md`.
- Harga **Paket Lengkap** diubah dari Rp79.000 menjadi **Rp69.000** (data contoh UI, dokumentasi, dan migration `0003_harga_paket_69000.sql`).
- Kurasi UI/UX: skip link + fokus keyboard konsisten, navigasi mobile peserta/publik, tabel admin diurutkan agar record mudah dipindai, ringkasan error form + error inline, penanda non-warna di grid nomor CAT, penutupan panel nomor dengan Escape, CTA landing ke `/daftar?next=/dashboard`.

### Added
- Gambar soal & opsi jawaban: upload PNG/JPG/WebP (maks 5 MB) ke Storage privat `soal` dari form admin (pertanyaan + tiap opsi A–E) dengan pratinjau/ganti/hapus; validasi Zod path `soal/...`; pertanyaan/opsi boleh berupa gambar saja (teks boleh kosong); signed URL 6 jam dibuat server untuk pratinjau admin, simulasi CAT, dan pembahasan. File: `lib/gambar-soal.ts`, `components/admin/InputGambarSoal.tsx`, `FormSoal`, halaman admin/CAT/pembahasan. Detail: `docs/fitur/gambar-soal.md`.
- Integrasi **Paket Eceran**: migration `0008_paket_eceran.sql` (`transaksi.jenis/tryout_id`, tabel `akses_eceran` + `pesanan_eceran` dengan RLS & Realtime, RPC `catat_niat_eceran`, `proses_pembayaran`/`terapkan_transaksi_pending`/`terapkan_transaksi_manual` sadar produk, `mulai_tryout` + `lihat_pembahasan` menghormati akses eceran). Server action `catatNiatEceran` (Zod) saat klik beli; dashboard membaca `pengaturan.harga_eceran` + status akses per tryout; halaman menunggu memantau `akses_eceran` (Realtime + polling 5 detik); halaman hasil/pembahasan membuka akses untuk pembeli eceran; `/paket-saya`, riwayat/status transaksi, dan admin transaksi menampilkan produk & tryout eceran; validasi harga eceran < Paket Lengkap. `types/database.ts` digenerate ulang.
- Halaman peserta baru (diadaptasi dari `kelasxtra-frontend`): **Riwayat Transaksi** (`/transaksi`), **Status Transaksi** (`/transaksi/[refId]` dengan Realtime + polling 5 detik + stepper), **Profil** (`/profil`), **Ubah Password** (`/profil/password` verifikasi password lama), **Paket Saya** (`/paket-saya`); nav peserta ditambah. Migration `0007_peserta_transaksi_profil.sql`: policy RLS `transaksi sendiri` + RPC `ubah_nama_sendiri`.
- Kurasi manajemen soal (`docs/fitur/manajemen-soal.md`): metadata soal (kode, level, status draf/review/siap/arsip, dipakai di paket), ringkasan stok & filter pemakaian di Bank Soal, form soal dengan level/status, penyusun tryout mengunci soal yang sudah dipakai paket lain, validasi duplikat lintas paket di import.
- Model bisnis **Paket Eceran**: 1 tryout premium (110 soal + pembahasan) Rp5.000 via link Lynk terpisah, berlaku sampai tanggal akhir akses. UI: tombol + modal beli eceran di kartu tryout premium, harga eceran di pengaturan admin, kartu paket & FAQ di landing, dukungan label paket eceran di halaman menunggu. Integrasi DB/webhook ada di entri terpisah di atas (`docs/fitur/paket-eceran.md`).
- `components/ui-ext/RingkasanGalat.tsx`, `components/peserta/NavPeserta.tsx`; dokumentasi kurasi di `docs/fitur/ui-ux-audit.md`.
- Tahap UI Fase 4–6 (data contoh di `lib/data-contoh.ts`, integrasi backend menyusul):
  - Peserta: `/riwayat`, `/pembahasan/[sesiId]` (grid nomor, filter kategori, navigasi keyboard, watermark email), kartu tawaran skor di hasil tryout.
  - Admin: ringkasan, bank soal + form tambah/edit, import CSV/Excel (pratinjau & laporan gagal), kelola tryout + penyusun komposisi 110 soal, transaksi (filter, detail, terapkan manual), user, pengaturan.
  - Publik: landing baru, `/syarat`, `/refund`, `/kontak` (form UI), header/footer bersama.
  - Komponen UI tambahan: `TautanTombol`, `Textarea`, `Select`; format tanggal Indonesia di `lib/format.ts`.
- Fase 3 (UI): kartu Paket Lengkap + tombol beli dengan modal email dan pencegahan klik dobel di dashboard; halaman `/menunggu-pembayaran` dengan Realtime `profiles` + fallback polling 5 detik, redirect otomatis saat premium aktif, dan 4 keadaan tampilan.
- Migration `0002_realtime_profiles.sql`: menambahkan `profiles` ke publikasi `supabase_realtime` (sudah diterapkan ke remote).
- `lib/premium.ts` (`apakahPremium` dipakai server & client), `lib/format.ts` (`formatRupiah`), `components/ui-ext/TombolCobaLagi.tsx`.
- Fase 2 — Simulasi CAT: dashboard daftar tryout + kunci premium, halaman CAT (timer server, grid nomor, keyboard, antrean jawaban serial/offline dengan `sessionStorage`, deteksi tab ganda), finalisasi idempoten, halaman hasil skor vs ambang batas, skeleton/error/empty state.
- Fase 1 — Auth & Layout: daftar/login email+password + Google, callback `/auth/callback`, guard `proxy.ts` (peserta wajib login, `/admin` wajib admin), layout peserta dengan badge premium, komponen `Input`.
- Fase 0 — Setup: Next.js 16 (App Router, TS strict), Tailwind v4 + token desain owner, Zod, `@supabase/ssr`.
- `lib/env.ts` validasi env, security headers di `next.config.ts`, `.env.example`.
- Migration `0001_schema.sql` diterapkan ke Supabase + `types/database.ts`.
- Edge Function `lynk-webhook` sudah di-deploy (`--no-verify-jwt`) dengan validasi Zod & event gating; menunggu konfigurasi URL/secret/event aktual owner.
- Dokumentasi: `README.md`, `docs/PROGRESS.md`, `docs/KEPUTUSAN.md`, `docs/IDE.md`, `docs/fitur/webhook-lynk.md`.
