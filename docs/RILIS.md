# Checklist Rilis v1.0.0

Status: **hampir siap** — kode sudah digabung ke `main` dan lolos QA/E2E; item di bawah yang belum dicentang wajib diselesaikan sebelum tag `v1.0.0` dipublikasikan.

## 1. Kode & deploy web
- [x] Branch `fase-3-verifikasi-webhook` dan `qa-pentest-2026-12-27` (berisi UI polish, guard sesi, `/sudah-bayar`, laporan QA) di-merge ke `main`.
- [x] `npm run lint`, `npm run typecheck`, `npm run build` lolos di `main`.
- [ ] Push `main` ke `origin` dan pastikan Vercel melakukan deploy dari `main`.
- [ ] Isi Environment Variables Vercel **production**:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `NEXT_PUBLIC_LYNK_CHECKOUT_URL` (link Paket Lengkap)
  - `NEXT_PUBLIC_LYNK_CHECKOUT_URL_SATUAN` (link 1 Paket Soal)
- [ ] Atur domain produksi (DNS + HTTPS) lalu verifikasi:
  - `curl -I https://<domain>/` → CSP, `X-Frame-Options: DENY`, HSTS, `Referrer-Policy`, `X-Content-Type-Options`, `Permissions-Policy`, tanpa `X-Powered-By`.
  - Anon ke `/dashboard`, `/admin`, `/profil` → redirect `/login?next=...`.
  - `/`, `/sudah-bayar`, `/syarat`, `/refund`, `/kontak`, `/login`, `/daftar` tampil normal di HP.

## 2. Supabase Auth & database
- [x] Migration `0001`–`0009` diterapkan ke remote; tipe `types/database.ts` sinkron.
- [x] Webhook Lynk aktif; `LYNK_MERCHANT_KEY` & `LYNK_EVENT_SUKSES=payment.received` benar; `test_event` 200; signature palsu 401; payload aktual cocok.
- [ ] Supabase Dashboard → Authentication → URL Configuration:
  - Site URL = `https://<domain>`
  - Redirect URLs: `https://<domain>/auth/callback`
- [ ] Aktifkan **Leaked Password Protection** (Authentication → Settings/Password Security).
- [ ] Pastikan Google OAuth (Client ID/Secret + redirect `https://<domain>/auth/callback`) sudah aktif, **atau** sembunyikan tombol Google di login/daftar bila belum dipakai.
- [ ] Putuskan CAPTCHA (masih backlog) / pastikan rate limit bawaan Supabase aktif untuk traffic publik.
- [ ] Opsional: SMTP kustom bila email verifikasi/OTP akan dipakai ramai.

## 3. Lynk.id
- [x] Dua link checkout aktif dan sesuai harga: Paket Lengkap Rp69.000; 1 Paket Soal Rp5.000.
- [ ] Di produk Lynk, set redirect setelah pembayaran ke `https://<domain>/sudah-bayar` (atau cantumkan tautannya di deskripsi produk).
- [ ] Uji **transaksi uang nyata**:
  - [ ] Paket Lengkap dari tombol website → bayar email sama → halaman menunggu redirect ke dashboard, badge Premium.
  - [ ] Paket Lengkap dibeli langsung di Lynk.id dengan email akun terdaftar → premium aktif; dengan email belum terdaftar → daftar pakai email sama → aktif otomatis.
  - [ ] 1 Paket Soal dari dashboard → pilih tryout → bayar email sama → badge `1 Paket Soal`, hanya tryout itu yang terbuka + pembahasan; tryout premium lain tetap terkunci.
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
- [ ] Smoke test production: daftar/login email, login Google (bila aktif), dashboard, mulai tryout, selesai, hasil, riwayat, pembahasan (premium & terkunci), `/sudah-bayar`, admin.
- [ ] Uji guard 1 akun 1 login lintas perangkat nyata (login akun sama di 2 browser → browser lama diarahkan ke `/login?error=sesi-berganti`, tab CAT lama berhenti menyimpan).
- [ ] Uji HP fisik minimal 1 perangkat (390px) untuk CAT & pembayaran.
- [ ] Uji upload gambar soal (PNG/JPG/WebP ≤5 MB) + tampil via signed URL di CAT/pembahasan.

## 6. Penutupan rilis
- [ ] Pindahkan `[Unreleased]` di `CHANGELOG.md` menjadi `[1.0.0] - <tanggal>`.
- [ ] Commit final, push `main`.
- [ ] Buat tag: `git tag -a v1.0.0 -m "Rilis v1.0.0" && git push origin v1.0.0`.
- [ ] Pantau log Vercel / Supabase Edge Function 24 jam pertama (error 401/400/500, webhook `diterapkan`/`perlu_cek`).
