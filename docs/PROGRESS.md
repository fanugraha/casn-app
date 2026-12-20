# PROGRESS

Centang per fitur selesai; tambahkan tanggal + catatan singkat.

## Fase 0 — Setup
- [x] Next.js + library UI owner + Zod + `@supabase/ssr` (2026-12-20)
- [x] `lib/env.ts`, security headers, `.env.example` (2026-12-20)
- [x] Skema ke `supabase/migrations/`, generate types (2026-12-20)
- [x] `README.md`, `CHANGELOG.md`, `docs/` (PROGRESS berisi checklist fase 0–6) (2026-12-20)
- [ ] `git init`, `.gitignore`, commit awal, push (commit belum di-push: remote belum ada)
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
- [ ] Setup webhook (deploy, isi URL & secret, sesuaikan field payload, validasi Zod) — sebagian selesai 2026-12-20: handler divalidasi Zod, signature timing-safe diverifikasi sebelum event filter, event diabaikan 200 bila `LYNK_EVENT_SUKSES` belum diatur; sudah di-deploy `--no-verify-jwt`. Uji HTTP lolos: signature palsu 401, event valid belum diatur 200 ignored, payload/event kosong 400, GET 405, secret kosong 500. **Menunggu owner:** isi URL webhook di Lynk, kirim/isi `LYNK_MERCHANT_KEY`, klik Test URL → catat event & path payload, transaksi uji nyata.
- **Lolos jika:** transaksi tes mengaktifkan premium otomatis; webhook dikirim 2x tidak dobel; signature palsu ditolak 401; bayar dulu baru daftar tetap aktif. — **belum lolos penuh**: 401 signature palsu, build/lint/typecheck lolos; transaksi uji, dobel kirim, dan bayar-dulu-daftar menunggu konfigurasi owner (lihat `docs/fitur/pembayaran-lynk.md`).

## Fase 4 — Pembahasan & Tawaran
- [ ] Pembahasan (konten tersanitasi, watermark email, gambar via signed URL)
- [ ] Tawaran berbasis skor di halaman hasil (non-premium)
- [ ] Riwayat pengerjaan
- **Lolos jika:** non-premium tidak bisa melihat pembahasan walau menebak URL atau memanggil RPC langsung.

## Fase 5 — Admin
- [ ] CRUD soal + gambar; cek konflik `updated_at`
- [ ] Import CSV/Excel (validasi Zod, preview, laporan baris gagal)
- [ ] Susun tryout; transaksi (Realtime, terapkan manual `perlu_cek`); user; pengaturan
- **Lolos jika:** tryout 110 soal dari 1 CSV; dua admin edit soal sama → yang kedua diminta muat ulang.

## Fase 6 — Landing & Rilis
- [ ] Landing, Syarat & Ketentuan, Refund, Kontak, SEO dasar
- [ ] Audit akhir: `npm audit`, cek RLS dengan akun peserta (coba `select` soal → harus gagal), cek header keamanan
- [ ] Uji alur penuh; CHANGELOG → `v1.0.0`, tag `v1.0.0`
