# Aktivasi Pembelian Lynk (Pintu 2)

## Tujuan
Pembeli yang membayar langsung di Lynk.id tidak perlu tahu password/daftar lebih dulu. Mereka masuk lewat halaman `/aktivasi` dengan dua cara cepat:
1. **Lanjut dengan Google** (1 klik) memakai email yang sama seperti saat membayar.
2. **Email + Ref ID Lynk** (1 formulir) untuk email non-Google: sistem mencocokkan email + Ref ID dengan transaksi Lynk, lalu membuat sesi login otomatis.

Tidak ada OTP/magic link email dan tidak butuh SMTP untuk alur ini.

## Dua pintu masuk
1. **Pintu web (lama):** Daftar/Masuk → pilih paket di dashboard → bayar di Lynk → kembali ke halaman menunggu.
2. **Pintu Lynk (`/aktivasi`):**
   - **Google:** `masukGoogle` dengan `next=/aktivasi`; setelah callback sesi diklaim (`klaim_sesi_aktif`).
   - **Email + Ref ID:** `klaimDenganRef` memakai Supabase Admin (service role, server-only) untuk:
     - memeriksa `transaksi` berdasarkan `ref_id`: email harus sama (case-insensitive), `jenis` bukan `tidak_diketahui`, status `pending_user` atau `diterapkan` (status `perlu_cek` ditolak dengan arahan ke Kontak);
     - membuat tautan verifikasi internal via `auth.admin.generateLink({ type: "magiclink", email })` lalu mengarahkan browser ke `/auth/callback?token_hash=<hash>&type=<tipe>&next=/aktivasi` (bukan `action_link`, sehingga tidak ada token di URL hash);
     - callback memverifikasi token + mengklaim sesi; user langsung masuk.
   - Setelah login, `/aktivasi` menampilkan: Paket Lengkap aktif, daftar 1 Paket Soal aktif, transaksi eceran `pending_user` tanpa tryout + form pilih tryout (`klaim_eceran_pending`), atau state belum ada akses + muat ulang.

## Perubahan database (migration `0010_aktivasi_lynk.sql`)
- `proses_pembayaran`: eceran tanpa niat beli website tidak lagi `perlu_cek`; disimpan `pending_user` tanpa `tryout_id`, respons `menunggu_pilih_tryout` (email terdaftar) atau `menunggu_daftar` (belum terdaftar). Eceran dengan niat beli tetap `diterapkan`.
- `terapkan_transaksi_pending`: eceran tanpa `tryout_id` dibiarkan `pending_user` untuk dipilih saat aktivasi; Paket Lengkap tetap diterapkan otomatis (termasuk oleh trigger `handle_new_user` saat akun baru dibuat).
- RPC `klaim_eceran_pending(p_ref_id, p_tryout_id)`:
  - cek login + `cek_sesi_aktif()` → `SESI_BERGANTI` ditolak;
  - kunci baris transaksi; email transaksi harus = email akun (`BUKAN_MILIK_ANDA`);
  - `jenis` harus `eceran`, status `pending_user`, `tryout_id` masih null;
  - tryout harus aktif & non-gratis; tolak bila sudah punya akses aktif (`SUDAH_AKSES`);
  - isi `akses_eceran` + update transaksi (`diterapkan`, `user_id`, `tryout_id`, `diterapkan_at`); idempoten (`duplikat` / `SUDAH_DITERAPKAN`).

## File
- `app/(public)/aktivasi/page.tsx` — halaman Pintu 2 (anonim & sudah login).
- `components/auth/FormAktivasi.tsx` — tombol Google + form Email/Ref ID.
- `components/aktivasi/FormKlaimEceran.tsx` — pilih tryout & klaim eceran.
- `lib/actions/aktivasi.ts` — `klaimDenganRef`, `klaimEceranPending`.
- `lib/supabase/admin.ts` — klien service role server-only untuk verifikasi transaksi & generate sesi (wajib env `SUPABASE_SERVICE_ROLE_KEY`, **tidak** `NEXT_PUBLIC_*`).
- `components/auth/InfoLynk.tsx`, `app/(public)/sudah-bayar/page.tsx`, `components/public/SitusFooter.tsx`, `app/page.tsx`.
- `supabase/migrations/0010_aktivasi_lynk.sql`, `types/database.ts`.

## Keamanan & race condition
- **Ref ID diperlakukan sebagai kode rahasia** (32 hex acak dari Lynk) + harus cocok dengan email transaksi; jangan bagikan struk. Email saja tidak cukup; Ref ID saja tidak cukup.
- Transaksi `perlu_cek`/jenis tidak diketahui tidak bisa diklaim otomatis → diarahkan ke admin.
- `generateLink` tidak mengirim email; token diverifikasi oleh `verifyOtp` di `/auth/callback` (server), lalu `klaimSesiTunggal` memastikan guard 1 sesi tetap berlaku.
- Sesi login lama otomatis tergantikan oleh sesi hasil klaim; `SESI_BERGANTI` tetap ditolak di RPC.
- Klaim eceran memakai `FOR UPDATE` + cek email akun + status; dua klik bersamaan hanya satu berhasil.
- `SUPABASE_SERVICE_ROLE_KEY` hanya dibaca di server action/server module; tidak pernah dikirim ke browser/log.
- **Risiko yang tersisa:** belum ada rate limit khusus percobaan Ref ID (Ref ID berentropi tinggi); re-login berulang dengan email + Ref ID yang sama dimungkinkan selama transaksi masih ada. Bila perlu lebih ketat: tambah rate limit per IP/email dan/atau sekali pakai + reset password.
- SMTP kustom tetap dibutuhkan untuk email konfirmasi pendaftaran email/password & reset password biasa (bukan untuk Pintu 2).

## Verifikasi (2026-12-29)
- Build/lint/typecheck lolos.
- Uji browser lokal dengan service role key:
  - Email/Ref ID salah → pesan "Email atau Ref ID tidak cocok dengan transaksi pembayaran."
  - Pembelian Paket Lengkap Rp69.000 (email baru belum terdaftar) → webhook `menunggu_daftar` → form Email+Ref ID → otomatis dibuat akun + masuk → `/aktivasi` menampilkan `Paket Lengkap aktif`; data uji dihapus.
  - Pembelian eceran Rp5.000 (email baru) → webhook `menunggu_daftar` → klaim Email+Ref ID → `/aktivasi` menampilkan pilihan tryout → klik Aktifkan → `Paket 1 Tryout aktif` + badge `1 Paket Soal`; data uji dihapus.
  - Tombol Google mengarah ke `accounts.google.com` (belum login Google end-to-end).
- Belum diuji: rate limit Ref ID, login Google end-to-end, dan uji production setelah env service role ditambahkan.

## Cara uji manual
1. Beli langsung di Lynk.id (Paket Lengkap atau 1 Paket Soal) dengan email apa pun.
2. Buka `/aktivasi` → klik **Lanjut dengan Google** (email sama) ATAU isi **email + Ref ID dari struk Lynk** → langsung masuk.
3. Paket Lengkap: tampil aktif → Buka Dashboard. Eceran: pilih satu tryout → Aktifkan → dashboard menampilkan badge `1 Paket Soal`.
