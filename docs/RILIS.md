# Checklist Rilis v1.0.0

Status: **hampir siap** — kode sudah digabung ke `main` dan lolos QA/E2E; item di bawah yang belum dicentang wajib diselesaikan sebelum tag `v1.0.0` dipublikasikan.

## 1. Kode & deploy web
- [x] Branch `fase-3-verifikasi-webhook` dan `qa-pentest-2026-12-27` (berisi UI polish, guard sesi, `/sudah-bayar`, laporan QA) di-merge ke `main`.
- [x] `npm run lint`, `npm run typecheck`, `npm run build` lolos di `main`.
- [x] Push `main` ke `origin`; project Vercel **`casn-app`** (akun `fajar-ari-ns-projects`) deploy dari `main` — status **Ready** (2026-12-29), URL produksi: **https://casn-app.vercel.app**.
  - Catatan: ada project duplikat `casn-app-gwz6` di akun yang sama; gunakan `casn-app`, duplikat boleh dihapus nanti.
- [x] Environment Variables Vercel **production** terisi (disimpan 2026-12-29):
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `NEXT_PUBLIC_LYNK_CHECKOUT_URL`
  - `NEXT_PUBLIC_LYNK_CHECKOUT_URL_SATUAN`
- [x] Tambah **`SUPABASE_SERVICE_ROLE_KEY`** (secret server-only, **bukan** `NEXT_PUBLIC_*`) di Vercel production untuk fitur klaim Email + Ref ID Lynk di `/aktivasi` (disimpan 2026-12-29); jangan pernah commit/ditulis ke client.
- [x] Verifikasi produksi `https://casn-app.vercel.app` (2026-12-29):
  - Header: CSP, `X-Frame-Options: DENY`, HSTS, `Referrer-Policy`, `X-Content-Type-Options`, `Permissions-Policy`; tanpa `X-Powered-By`.
  - `/`, `/sudah-bayar`, `/login`, `/daftar`, `/syarat`, `/refund`, `/kontak` = 200; mobile 390px tanpa overflow/page error.
  - Anon ke `/dashboard`, `/admin`, `/profil`, `/transaksi` → 307 ke `/login?next=...`.
- [ ] (Opsional) Pasang domain kustom + HTTPS di Vercel; bila domain berubah, perbarui juga Site URL/Redirect Supabase & redirect Lynk.

## 2. Supabase Auth & database
- [x] Migration `0001`–`0009` diterapkan ke remote; tipe `types/database.ts` sinkron.
- [x] Webhook Lynk aktif; `LYNK_MERCHANT_KEY` & `LYNK_EVENT_SUKSES=payment.received` benar; `test_event` 200; signature palsu 401; payload aktual cocok.
- [x] Supabase Dashboard → Authentication → URL Configuration (diperbarui 2026-12-29 via `supabase config push`):
  - Site URL = `https://casn-app.vercel.app`
  - Redirect URLs: `https://casn-app.vercel.app/auth/callback` dan `http://localhost:3000/auth/callback`
- [ ] Aktifkan **Leaked Password Protection** (Authentication → Settings/Password Security) — belum bisa lewat CLI, perlu toggle dashboard.
- [x] Google OAuth terdeteksi aktif di konfigurasi remote (Client ID terisi); [ ] uji login Google end-to-end di produksi.
- [ ] Putuskan CAPTCHA (masih backlog) / pastikan rate limit bawaan Supabase aktif untuk traffic publik.
- [ ] **SMTP kustom (Resend/Brevo/dll.)** untuk email konfirmasi pendaftaran email/password & reset password.(Pintu 2 Lynk memakai Google/Email+Ref ID, tidak butuh email OTP.)

## 3. Lynk.id
- [x] Dua link checkout aktif dan sesuai harga: Paket Lengkap Rp69.000; 1 Paket Soal Rp5.000.
- [ ] Di produk Lynk, set redirect setelah pembayaran ke `https://casn-app.vercel.app/aktivasi` (atau cantumkan tautannya di deskripsi produk).
- [ ] Uji **transaksi uang nyata**:
  - [ ] Paket Lengkap dari tombol website → bayar email sama → halaman menunggu redirect ke dashboard, badge Premium.
  - [ ] Paket Lengkap dibeli langsung di Lynk.id dengan email akun terdaftar → premium aktif; dengan email belum terdaftar → daftar pakai email sama → aktif otomatis.
  - [ ] 1 Paket Soal dari dashboard → pilih tryout → bayar email sama → badge `1 Paket Soal`, hanya tryout itu yang terbuka + pembahasan; tryout premium lain tetap terkunci.
  - [ ] 1 Paket Soal dibeli **langsung di Lynk.id** → buka `/aktivasi` → klik **Lanjut dengan Google** (email sama) ATAU isi **email + Ref ID** dari struk Lynk → pilih satu tryout → aktif.
  - [ ] Paket Lengkap dibeli langsung di Lynk.id dengan email belum terdaftar → `/aktivasi` → Google atau Email+Ref ID → akun dibuat otomatis & premium aktif.
  - [ ] Kirim ulang webhook (Lynk/duplikat) → status `duplikat`, akses tidak dobel.
  - [ ] Bila menurunkan harga untuk uji: kembalikan `harga_paket`/`harga_eceran` ke nilai produksi.
- [ ] Bersihkan transaksi uji lama berstatus `perlu_cek` bila sudah tidak diperlukan (atau terapkan manual bila memang transaksi sah).

## 4. Gap produk yang perlu dibereskan
- [ ] **Form Kontak masih dummy** (menampilkan sukses tanpa mengirim). Sambungkan backend/email, atau ganti dengan kontak asli (email/WhatsApp) dan hapus klaim kirim palsu.
- [ ] **Harga & tanggal di landing masih statis** (`PENGATURAN_CONTOH`). Sambungkan ke tabel `pengaturan` atau setujui pembekuan harga sampai rilis berikutnya.
- [x] Import `.xlsx` belum didukung, tetapi UI sudah menjelaskan CSV-only dan cara simpan Excel sebagai CSV (bukan blocker).
- [ ] Opsional lanjutan: nonce CSP, optimasi index/RLS advisor, soft-404 halaman ber-login.

## 5. Uji pra-rilis di production
- [x] QA & pentest lokal + remote (RLS, header, webhook, 390/1280) — `docs/fitur/qa-pentest-2026-12-27.md`.
- [x] Uji alur penuh E2E (gratis → Paket Lengkap simulasi webhook → eceran simulasi webhook → pembahasan → admin import 110 CSV) di build produksi lokal — laporan §9.
- [x] Smoke test publik production (2026-12-29): `/`, `/sudah-bayar`, `/login`, `/daftar`, `/syarat`, `/refund`, `/kontak` 200 tanpa overflow/page error; header keamanan & redirect anon lolos.
- [ ] Smoke test production terautentikasi: daftar/login email, login Google (bila aktif), dashboard, mulai tryout, selesai, hasil, riwayat, pembahasan (premium & terkunci), pembelian, admin.
- [ ] Uji guard 1 akun 1 login lintas perangkat nyata (login akun sama di 2 browser → browser lama diarahkan ke `/login?error=sesi-berganti`, tab CAT lama berhenti menyimpan).
- [ ] Uji HP fisik minimal 1 perangkat (390px) untuk CAT & pembayaran.
- [ ] Uji upload gambar soal (PNG/JPG/WebP ≤5 MB) + tampil via signed URL di CAT/pembahasan.

## 6. Penutupan rilis
- [ ] Pindahkan `[Unreleased]` di `CHANGELOG.md` menjadi `[1.0.0] - <tanggal>`.
- [ ] Commit final, push `main`.
- [ ] Buat tag: `git tag -a v1.0.0 -m "Rilis v1.0.0" && git push origin v1.0.0`.
- [ ] Pantau log Vercel / Supabase Edge Function 24 jam pertama (error 401/400/500, webhook `diterapkan`/`perlu_cek`).
