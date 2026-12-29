# PROGRESS

Centang per fitur selesai; tambahkan tanggal + catatan singkat.

## Fase 0 — Setup
- [x] Next.js + library UI owner + Zod + `@supabase/ssr` (2026-12-20)
- [x] `lib/env.ts`, security headers, `.env.example` (2026-12-20)
- [x] Skema ke `supabase/migrations/`, generate types (2026-12-20)
- [x] `README.md`, `CHANGELOG.md`, `docs/` (PROGRESS berisi checklist fase 0–6) (2026-12-20)
- [x] `git init`, `.gitignore`, commit awal, push — remote `github.com/fanugraha/casn-app` ditambahkan 2026-12-21; `main` + branch `ui-fase-4-6` sudah di-push.
- **Lolos jika:** build sukses, konek Supabase, header keamanan terpasang.

## Fase 1 — Auth & Layout
- [x] Daftar/login email+password dan Google — kode + server action + callback (2026-12-20). **Tertunda:** CAPTCHA ditunda owner; Google perlu Client ID/Secret di dashboard Supabase; rate limit bawaan aktif.
- [x] Middleware (Next.js 16: `proxy.ts`): peserta wajib login, `/admin` wajib admin (cek server, ganda di proxy + layout) (2026-12-20)
- [x] Layout peserta + badge premium (2026-12-20)
- **Lolos jika:** user baru otomatis punya `profiles`; non-admin ditolak di `/admin` meski akses URL langsung. — terverifikasi 2026-12-20 (lihat `docs/fitur/auth-layout.md`).

## Fase 2 — Simulasi CAT
- [x] Dashboard: list tryout, premium terkunci, skeleton & empty state (2026-12-20)
- [x] Halaman CAT: timer dari server, grid nomor, navigasi keyboard, antrean jawaban serial + status simpan, deteksi tab ganda (2026-12-20)
- [x] Selesai: tunggu antrean kosong → `selesaikan_tryout` (idempoten) (2026-12-20)
- [x] Halaman hasil: skor vs ambang batas (2026-12-20)
- **Lolos jika:** klik cepat 20x tetap menyimpan jawaban terakhir; offline 10 detik lalu online tidak kehilangan jawaban; refresh melanjutkan; waktu habis menutup sesi; klik "Selesai" dobel tidak menghitung dobel. — terverifikasi 2026-12-20: lint, typecheck, build lolos + 6 uji unit `lib/answer-queue.ts`. **Uji manual browser end-to-end menunggu akun peserta + data tryout/soal uji** (lihat `docs/fitur/cat.md`).

## Fase 3 — Pembayaran Lynk
- [x] Tombol beli (anti dobel klik) → modal "Bayar pakai email yang sama: {email}" → checkout Lynk (2026-12-20)
- [x] Halaman menunggu: Realtime `profiles` + fallback polling → redirect saat aktif (2026-12-20); migration `0002_realtime_profiles.sql` sudah diterapkan ke remote
- [x] Setup webhook (deploy, isi URL & secret, sesuaikan field payload, validasi Zod) — selesai dan diverifikasi 2026-12-27: fungsi ACTIVE; secret `LYNK_MERCHANT_KEY` & `LYNK_EVENT_SUKSES` (`payment.received`) cocok; `test_event` 200, signature palsu 401; payload aktual Lynk (`data.message_data.refId/totals.grandTotal/customer.email`, `data.message_id`) cocok dengan handler; simulasi bertanda tangan sah: Paket Lengkap Rp69.000 → `menunggu_daftar`, duplikat → `duplikat`, eceran Rp5.000 tanpa niat → `perlu_cek`; baris uji dihapus. Dua URL checkout Lynk (Rp69.000 & Rp5.000) terverifikasi aktif. **Tinggal:** transaksi uang nyata & pastikan env checkout sama di Vercel.
- **Lolos jika:** transaksi tes mengaktifkan premium otomatis; webhook dikirim 2x tidak dobel; signature palsu ditolak 401; bayar dulu baru daftar tetap aktif. — **belum lolos penuh berbasis uang nyata**: 401 signature palsu, duplikat, dan alur `menunggu_daftar` sudah teruji via simulasi bertanda tangan sah; transaksi uang nyata menunggu owner (lihat `docs/fitur/webhook-lynk.md` & `docs/fitur/pembayaran-lynk.md`).

## Tambahan model bisnis — Paket Eceran (di luar fase awal)
- [x] Eceran 1 paket soal Rp5.000 (1 tryout premium + pembahasan, sampai tanggal akhir akses) — **integrasi selesai 2026-12-20**: migration `0008` (kolom `transaksi.jenis/tryout_id`, tabel `akses_eceran` + `pesanan_eceran` + RLS + Realtime, RPC `catat_niat_eceran`, `proses_pembayaran`/`terapkan_transaksi_pending`/`terapkan_transaksi_manual` sadar produk, `mulai_tryout` & `lihat_pembahasan` cek akses eceran), dashboard baca harga DB + akses eceran, halaman menunggu pantau `akses_eceran`, paket-saya/riwayat/status transaksi menampilkan produk, admin transaksi menampilkan produk/tryout. Teruji SQL 38 skenario (rollback) + lint/typecheck/build lolos. **Menunggu owner:** isi `NEXT_PUBLIC_LYNK_CHECKOUT_URL_SATUAN`, uji transaksi Lynk eceran nyata + dobel kirim. Detail: `docs/fitur/paket-eceran.md`.

## Kurasi manajemen soal (2026-12-20)
- [x] UI bank soal: kode, level, status (draf/review/siap/arsip), `dipakaiDi`, ringkasan stok, filter kategori/status/level/pemakaian, cari kode/teks.
- [x] UI form soal: pilih level & status; catatan hanya Siap bisa masuk paket.
- [x] UI penyusun tryout: hanya soal Siap; soal milik paket lain dikunci; import menandai duplikat lintas paket.
- [ ] Integrasi: kolom metadata & unique `tryout_soal(soal_id)`, validasi server, paket aktif beku, audit log, aksi massal/arsip. Detail: `docs/fitur/manajemen-soal.md`.

## Kurasi UI lanjutan (2026-12-20)
- [x] Navbar peserta: dropdown profil ala `kelasxtra-frontend` (avatar inisial, status paket, tautan Profil/Paket Saya/Transaksi/Ubah Password/Keluar); fokus keyboard amber di header/footer/auth.
- [x] Modal: tombol tutup X, focus trap Tab, Escape, scroll internal; modal konfirmasi pembayaran Paket Lengkap & 1 Paket Soal dirapikan (ringkasan, peringatan email, validasi tautan checkout).
- [x] Error & 404: `app/error.tsx`, `app/not-found.tsx`, error peserta/admin baru dengan tombol coba lagi + jalan keluar.

## Halaman peserta tambahan (2026-12-20)
- [x] Riwayat transaksi (`/transaksi`): data `transaksi` milik sendiri (RLS + filter email), filter status, urut terbaru/terlama, statistik total/menunggu/dibelanjakan, empty state per tab, skeleton.
- [x] Status transaksi (`/transaksi/[refId]`): detail + stepper, Realtime UPDATE + polling 5 detik (berhenti setelah final/10 menit), salin Ref ID, tombol cek status.
- [x] Profil (`/profil`) + Ubah Password (`/profil/password`): ubah nama via RPC `ubah_nama_sendiri`; ubah password verifikasi password lama dulu.
- [x] Paket Saya (`/paket-saya`): status Paket Lengkap aktif/tidak + tautan transaksi/dashboard; navigasi peserta diperbarui.
- Migration `0007_peserta_transaksi_profil.sql` diterapkan + types diperbarui; teruji UI dengan transaksi uji (berhasil), data uji dibersihkan.

## Fase 4 — Pembahasan & Tawaran
- [x] Pembahasan (konten tersanitasi, watermark email, gambar via signed URL) — **UI selesai 2026-12-20**; **integrasi 2026-12-20:** guard akses server + RPC `lihat_pembahasan` (Zod), teks polos, watermark email, sesi belum selesai diarahkan ke halaman tryout; akses eceran per tryout dihormati di halaman pembahasan & hasil; **gambar soal/opsi via signed URL 2026-12-20** (lihat `docs/fitur/gambar-soal.md`).
- [x] Tawaran berbasis skor di halaman hasil (non-premium) — **UI selesai 2026-12-20** (`TawaranSkor` di halaman hasil memakai status premium yang sudah ada).
- [x] Riwayat pengerjaan — **UI selesai 2026-12-20**; **integrasi 2026-12-20:** query `sesi_tryout` milik user + judul tryout + ambang batas dari `pengaturan`, filter/empty state nyata (terverifikasi akun non-premium: empty state, build/lint lolos).
- **Lolos jika:** non-premium tidak bisa melihat pembahasan walau menebak URL atau memanggil RPC langsung. — guard server + RPC sudah terpasang; **uji manual dengan akun non-premium belum dilakukan**.
- Kurasi UI/UX 2026-12-20: skip link, fokus keyboard, navigasi mobile, urutan kolom tabel, ringkasan error form, penanda non-warna CAT (lihat `docs/fitur/ui-ux-audit.md`).

## Fase 5 — Admin
- [x] CRUD soal + gambar; cek konflik `updated_at` — **integrasi 2026-12-20:** CRUD Supabase + validasi Zod server (termasuk aturan nilai TWK/TIU/TKP & kode otomatis), konflik `updated_at` teruji (admin kedua ditolak + diminta muat ulang), metadata kode/level/status/dipakai-di, migration `0005`. **Upload gambar 2026-12-20:** upload PNG/JPG/WebP (maks 5 MB) ke Storage privat bucket `soal` untuk gambar soal & tiap opsi, pratinjau admin, signed URL di CAT/pembahasan, opsi/pertanyaan boleh berupa gambar saja (`docs/fitur/gambar-soal.md`).
- [x] Import CSV/Excel (validasi Zod, preview, laporan baris gagal) — **integrasi CSV 2026-12-20:** parsing CSV server + Zod per baris, deteksi duplikat (file & bank), pratinjau + laporan gagal, import massal; teruji 2 valid + 2 gagal. **Belum:** dukungan file Excel `.xlsx` (arahkan simpan sebagai CSV dulu).
- [x] Susun tryout; transaksi (Realtime, terapkan manual `perlu_cek`); user; pengaturan — **terintegrasi 2026-12-20:** pengaturan (4 kunci + konflik), tryout + penyusun (RPC atomik `admin_simpan_susunan_tryout`, migration `0006`), transaksi (data nyata + Realtime + fallback 15 detik + terapkan manual via RPC `terapkan_transaksi_manual`), user (profiles + jumlah sesi), dashboard admin (statistik + transaksi terbaru). Teruji: transaksi uji tampil realtime, terapkan manual mengubah status DB, data uji dibersihkan.
- **Lolos jika:** tryout 110 soal dari 1 CSV; dua admin edit soal sama → yang kedua diminta muat ulang. — kedua skenario sudah diuji terpisah (import & konflik `updated_at`); **uji alur penuh 110 soal dari 1 CSV belum dilakukan**.

## Rilis
- [x] Merge ke `main` (2026-12-27): `fase-3-verifikasi-webhook` + `qa-pentest-2026-12-27` (UI polish, guard sesi, `/sudah-bayar`, laporan QA) sudah digabung; build `main` lolos.
- [x] Deploy Vercel production 2026-12-29: project `casn-app` Ready di **https://casn-app.vercel.app**; 4 env production terisi; header keamanan, redirect anon, 7 halaman publik lolos smoke test. Supabase Auth Site URL & Redirect URL produksi diperbarui (localhost tetap).
- [ ] Publikasi produksi & tag `v1.0.0` — sisa item di `docs/RILIS.md`: leaked password protection, redirect Lynk → `/sudah-bayar`, transaksi uang nyata, form kontak, harga landing dinamis, smoke test terautentikasi, CHANGELOG/tag v1.0.0.

## Fase 6 — Landing & Rilis
- [ ] Landing, Syarat & Ketentuan, Refund, Kontak, SEO dasar — **UI selesai 2026-12-20** (landing, legal, form kontak, metadata); **belum:** form kontak nyata, finalisasi teks legal owner, sitemap/SEO lanjutan.
- [ ] Audit akhir: `npm audit`, cek RLS dengan akun peserta (coba `select` soal → harus gagal), cek header keamanan — **sebagian 2026-12-21:** `npm audit` 0 temuan; header keamanan lengkap (CSP, X-Frame-Options, HSTS, Referrer-Policy, X-Content-Type-Options, Permissions-Policy) terverifikasi di build produksi lokal; anon tanpa login: `select` soal/opsi_soal/sesi_tryout/jawaban/transaksi/profiles/akses_eceran → `[]`, `POST soal` → 401 RLS, RPC `lihat_pembahasan` → 401. **Tinggal:** uji dengan akun peserta yang login (bukan hanya anon).
- [ ] Uji alur penuh; CHANGELOG → `v1.0.0`, tag `v1.0.0`

## Perbaikan navigasi & kartu dashboard (2026-12-21)
- [x] Dashboard: Paket Lengkap + daftar tryout menjadi grid kartu responsif (1/2/3 kolom), tombol aksi di bawah kartu.
- [x] CAT: panel nomor soal sticky dengan scroll internal, tab kategori (Semua/TWK/TIU/TKP), dan input lompat nomor; bottom sheet mobile ikut diperbarui.

## Kurasi UI/UX lanjutan (2026-12-27)
- [x] Header publik sadar-sesi: pengguna login melihat `Dashboard`/`Panel Admin`, bukan `Masuk`/`Daftar` (streaming Suspense; fallback tetap).
- [x] Landing: FAQ satu baris penuh bisa diketuk (56px), daftar fitur harga bercentang, badge Paket Lengkap memakai token gold, bar komposisi soal selaras, pratinjau CAT punya label aksesibel.
- [x] Login/daftar mobile: hero diringkas sehingga form langsung terlihat; target sentuh nav/footer/filter dinaikkan ke 40–44px.
- [x] Riwayat: akses pembahasan dicek nyata per sesi → label `Pembahasan terkunci` + ikon gembok; progress bar skor per kategori; filter memakai `aria-pressed`.
- [x] Hasil: progress bar skor vs ambang batas; heading peserta diseragamkan.
- [x] Menu profil: pola disclosure (`aria-controls`, Escape mengembalikan fokus, item 44px); bottom sheet nomor CAT/pembahasan punya focus trap + fokus kembali ke pemicu.
- [x] Kartu Paket Lengkap di dashboard menampilkan fitur + tanggal aktif dari `pengaturan`; menu/filter admin disesuaikan target sentuh & semantik.
- Verifikasi: lint/typecheck/build lolos; cek browser 390px & 1280px tanpa overflow horizontal; FAQ, menu profil, filter, dan label terkunci teruji; header anon/peserta/admin benar. Detail: `docs/fitur/ui-ux-audit.md`.

## QA & Pentest (2026-12-27)
- [x] Quality gate: lint, typecheck, build lolos; `npm audit` 0 temuan; secret tidak ada di repo (hanya `.env.example`).
- [x] RLS/otorisasi SQL rollback: anon 0 akses tabel sensitif; peserta hanya data sendiri & tidak bisa ubah premium/pengaturan; RPC lintas user/premium/admin ditolak; admin sesuai peran; `sesi_aktif` tidak bisa diakses langsung.
- [x] Header keamanan lengkap; `X-Powered-By` dihapus (`poweredByHeader: false`); redirect anon, callback invalid, sanitasi `next`, 404 global terverifikasi.
- [x] Webhook Lynk: 405/400/401/test_event 200; simulasi bertanda tangan sah Paket Lengkap `menunggu_daftar`, duplikat, eceran tanpa niat `perlu_cek`; data uji dihapus.
- [x] QA browser 390/1280: 10 rute peserta + 8 rute admin lolos tanpa overflow/console error; `/admin` ditolak untuk peserta; 0 link rusak.
- [x] Laporan: `docs/fitur/qa-pentest-2026-12-27.md`. **Rekomendasi owner:** aktifkan leaked password protection di Supabase Auth; uji guard lintas perangkat & transaksi Lynk uang nyata.
- [x] Uji alur penuh E2E 2026-12-27: tryout gratis (jawab, ragu, navigasi, offline→online, refresh, selesai, hasil, riwayat, pembahasan terkunci) → Paket Lengkap via webhook simulasi 69.000 (premium aktif, Paket 2 + pembahasan, filter TIU, bottom sheet) → non-premium kembali → eceran Paket 3 via webhook simulasi 5.000 (modal, niat, halaman menunggu redirect, badge 1 Paket Soal, paket-saya, transaksi/detail, tryout + pembahasan; Paket 2 tetap terkunci) → admin import 110 CSV (110 valid, 110 tersimpan, 550 opsi) lalu cleanup 110 soal; semua data uji dihapus & state akun dikembalikan baseline. Detail di `docs/fitur/qa-pentest-2026-12-27.md` §9.
- [ ] Uji manual lintas perangkat nyata guard 1 sesi (butuh kredensial akun uji).

## Aktivasi Pembelian Lynk — Pintu 2 (2026-12-29)
- [x] Halaman publik `/aktivasi` versi rilis cepat: tombol **Lanjut dengan Google** + formulir **Email + Ref ID Lynk** (tanpa OTP/magic link email, tanpa SMTP). Form memeriksa transaksi via Supabase Admin (server-only `SUPABASE_SERVICE_ROLE_KEY`), lalu membuat sesi lewat `/auth/callback?token_hash=...&type=...&next=/aktivasi` (token diverifikasi `verifyOtp`, bukan URL hash).
- [x] Halaman saat sudah login menampilkan status Paket Lengkap aktif, daftar 1 Paket Soal aktif, pembayaran eceran pending + form pilih tryout, atau state belum ada akses + muat ulang.
- [x] Migration `0010_aktivasi_lynk.sql` diterapkan ke remote: eceran langsung Lynk → `pending_user` tanpa tryout (`menunggu_pilih_tryout`/`menunggu_daftar`), RPC `klaim_eceran_pending(ref_id, tryout_id)` (cek email akun, `FOR UPDATE`, idempoten, tolak tryout gratis/sudah dimiliki/sesi lama).
- [x] Tautan Pintu 2: `/sudah-bayar`, banner `InfoLynk` di login/daftar, catatan landing, footer (`Aktivasi Pembelian Lynk`). Teks bantuan eceran langsung diperbarui.
- [x] Verifikasi: SQL rollback lolos; lint/typecheck/build lolos; browser lokal Email/Ref salah → pesan cocok; pembelian Paket Lengkap email baru → klaim Email+Ref → otomatis masuk + `Paket Lengkap aktif`; pembelian eceran email baru → klaim → pilih tryout → `Paket 1 Tryout aktif`; tombol Google mengarah ke accounts.google.com; data uji dihapus. Detail: `docs/fitur/aktivasi-lynk.md`.
- [x] `SUPABASE_SERVICE_ROLE_KEY` (secret server-only) ditambahkan ke Vercel production 2026-12-29; branch `fase-3-aktivasi-ref` di-merge & ter-deploy. Uji production: `/aktivasi` 200, Email/Ref ID salah ditolak, eceran email baru → klaim otomatis masuk → pilih tryout → transaksi `diterapkan` + akses eceran terbentuk; data uji dihapus. Sisa: uji login Google end-to-end di production; SMTP kustom tetap dibutuhkan untuk email konfirmasi pendaftaran email/password & reset password biasa.

## Panduan pasca-pembayaran Lynk (2026-12-27)
- [x] Halaman publik `/sudah-bayar`: langkah cek email pembayaran → masuk/daftar dengan email sama → buka dashboard; penjelasan Lynk tidak membuat password website + tombol Masuk/Daftar.
- [x] Banner `InfoLynk` di `/login` & `/daftar`; tautan di footer (`Bantuan Pembayaran`) dan catatan harga landing.
- [x] Catatan khusus eceran: bayar 1 Paket Soal harus mulai dari dashboard; jika sudah langsung dari Lynk, hubungi Kontak dengan email + Ref ID.
- [ ] Owner mengatur URL redirect setelah pembayaran di produk Lynk ke `https://<domain-produksi>/sudah-bayar` (atau menaruh tautannya di deskripsi produk). Detail: `docs/fitur/sudah-bayar.md`.

## Guard 1 akun 1 login (2026-12-27)
- [x] Migration `0009_sesi_tunggal.sql` diterapkan ke remote: tabel `sesi_aktif` (RLS, tanpa akses langsung), RPC `klaim_sesi_aktif`/`cek_sesi_aktif`, guard `SESI_BERGANTI` di RPC peserta (ujian, eceran, ubah nama).
- [x] Login (password/daftar/Google/OTP/verifikasi password lama) mengklaim sesi; `signOut({scope:"others"})` best-effort; `keluar` memakai scope `local`.
- [x] Proxy + `lib/auth.ts` menolak sesi lama, membersihkan cookie, redirect `/login?error=sesi-berganti`; CAT menghentikan antrean & redirect login.
- [x] Uji SQL rollback (klaim awal, sesi baru, sesi lama ditolak, RPC `SESI_BERGANTI`) + lint/typecheck/build lolos; sesi peserta/admin lama tetap jalan setelah auto-klaim; pesan error login terverifikasi. Detail: `docs/fitur/guard-sesi-tunggal.md`.
- [ ] Uji manual lintas perangkat nyata dengan dua login akun yang sama (butuh kredensial akun uji).
