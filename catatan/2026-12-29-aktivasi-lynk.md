# 2026-12-29 — Aktivasi Pembelian Lynk (Pintu 2): Google + Email/Ref ID

## Konteks
Owner menilai kirim OTP/magic link email terlalu banyak langkah & menambah beban (SMTP). Owner memilih alur lebih sederhana: Google 1 klik + input email pembayaran dan Ref ID Lynk.

## Keputusan / perubahan
- `/aktivasi` anonim kini berisi:
  - tombol **Lanjut dengan Google** (email harus sama dengan email pembayaran), dan
  - form **Klaim dengan Email + Ref ID Lynk**.
- `klaimDenganRef` (server action) memakai Supabase Admin client (`SUPABASE_SERVICE_ROLE_KEY`, server-only) untuk:
  - cek transaksi by `ref_id` + email cocok + jenis valid + status `pending_user`/`diterapkan`; `perlu_cek` ditolak ke Kontak;
  - `auth.admin.generateLink({ type: "magiclink", email })` → ambil `hashed_token` & `verification_type`, arahkan browser ke `/auth/callback?token_hash=...&type=...&next=/aktivasi` (full page `window.location.assign` dari client agar cookie callback terpasang).
- Tidak ada OTP/magic link email terkirim; `signInWithOtp`/`kirimTautanAktivasi` dihapus.
- Eceran langsung Lynk tetap `pending_user` tanpa tryout (migration 0010) dan dipilih di `/aktivasi` via `klaim_eceran_pending`.

## Alasan
- Google 1 klik paling cepat & aman; Ref ID+email memberi jalur untuk non-Gmail tanpa SMTP.
- Ref ID Lynk berentropi tinggi (contoh 32 hex) dan hanya berlaku bersama email pembayaran; diperlakukan sebagai kode rahasia.

## Verifikasi / langkah berikutnya
- Lolos lokal: email/ref salah ditolak; Paket Lengkap email baru → klaim → auto-login → `Paket Lengkap aktif`; eceran email baru → klaim → pilih tryout → `Paket 1 Tryout aktif`; data uji dihapus.
- Perlu: tambahkan secret `SUPABASE_SERVICE_ROLE_KEY` di Vercel production (server-only, bukan NEXT_PUBLIC), deploy, uji production; uji Google end-to-end.
- Risiko tersisa: belum ada rate-limit khusus percobaan Ref ID; Ref ID dapat dipakai ulang untuk login selama transaksi ada; SMTP kustom tetap diperlukan untuk email konfirmasi pendaftaran email/password & reset password biasa.
