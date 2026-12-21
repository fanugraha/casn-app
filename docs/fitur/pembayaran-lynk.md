# Pembayaran Lynk — Paket Lengkap

## Tujuan
Peserta non-premium bisa membeli **Paket Lengkap** sekali bayar lewat Lynk.id; status premium aktif otomatis lewat webhook dan halaman menunggu langsung mengarahkan ke dashboard.

## Alur peserta
1. Dashboard menampilkan kartu **Paket Lengkap** (harga dari `pengaturan.harga_paket`) dengan tombol **Beli Paket Lengkap**.
2. Klik tombol → modal menampilkan **"Bayar pakai email yang sama: {email}"** + harga; tombol lanjut membuka checkout Lynk di tab baru lalu pindah ke `/menunggu-pembayaran`.
3. Halaman menunggu mengecek `profiles.premium_sampai` lewat Realtime (`postgres_changes` UPDATE `profiles` filter `id=eq.<uid>`) + polling 5 detik + cek ulang saat tab kembali fokus.
4. Saat `premium_sampai > sekarang` → redirect `/dashboard` + refresh; layout menampilkan badge Premium.
5. Pembayaran dengan email yang sama (walau akun belum terdaftar) tersimpan `pending_user`; trigger `handle_new_user` mengklaimnya saat daftar. Nominal kurang/email kosong → `perlu_cek` (admin).

## File
- `app/(peserta)/dashboard/page.tsx` — menyisipkan kartu Paket Lengkap dalam Suspense untuk non-premium.
- `components/premium/KartuPaketLengkap.tsx` — kartu harga/CTA (loading skeleton, error + coba lagi, kosong, sukses).
- `components/premium/TombolBeliPaket.tsx` — tombol + modal konfirmasi email + anti klik dobel.
- `components/premium/MenungguPembayaran.tsx` — halaman menunggu client (Realtime + polling, 4 keadaan).
- `app/(peserta)/menunggu-pembayaran/{page,loading}.tsx` — route server (redirect jika sudah premium) + skeleton.
- `components/ui-ext/TombolCobaLagi.tsx` — tombol `router.refresh()` untuk retry ringan.
- `lib/premium.ts` — `apakahPremium` (dipakai server `lib/auth.ts` & client).
- `lib/format.ts` — `formatRupiah`.
- `lib/validation/pembayaran.ts` — schema Zod harga paket.
- `supabase/migrations/0002_realtime_profiles.sql` — Realtime untuk `profiles`.
- `supabase/functions/lynk-webhook/index.ts` — webhook (lihat `webhook-lynk.md`).

## Database & RPC
- `profiles.premium_sampai` — sumber kebenaran status premium; peserta tidak bisa update langsung (RLS).
- `transaksi` — audit pembayaran, `ref_id` unik, status simpan `pending_user` / `diterapkan` / `perlu_cek` (hasil RPC juga bisa `menunggu_daftar` / `duplikat`; lihat `0001_schema.sql`).
- `proses_pembayaran(...)` — idempoten, hanya `service_role` (dipanggil Edge Function).
- `terapkan_transaksi_pending(uid)` — mengklaim transaksi pending berdasarkan email akun; dipanggil saat webhook dan trigger daftar.
- `pengaturan.harga_paket` — harga Paket Lengkap; `pengaturan.premium_berlaku_sampai` — tanggal akhir akses.
- Realtime: publikasi `supabase_realtime` + RLS `profil sendiri` (`profiles` select hanya baris sendiri).

## Keamanan & race condition
| Risiko | Penanganan |
|---|---|
| Dobel klik "Beli" / buka banyak tab | Ref guard (`prosesRef`) + tombol disabled/loading; modal terkunci selama proses; popup hanya dibuka sekali |
| Popup diblokir | Fallback `window.location.assign(checkoutUrl)` |
| URL checkout tidak aman | Validasi `http:`/`https:` sebelum dibuka (env juga divalidasi Zod saat start) |
| Realtime terputus / tidak terkirim | Polling 5 detik + cek saat fokus/visibility; error state dengan tombol coba lagi dan polling tetap jalan |
| Race cek status vs navigasi | Guard `selesaiRef`, `sedangCekRef`, `aktifRef`; cleanup channel, interval, dan listener; redirect hanya sekali |
| Realtime update tetapi User belum premium | Hanya aktif jika `premium_sampai > now`; server selalu sumber kebenaran (RLS + RPC) |
| Webhook dobel / signature palsu | Lihat `webhook-lynk.md`: `ref_id` unik + signature timing-safe 401 |
| Bayar sebelum daftar | Status `menunggu_daftar`; trigger `handle_new_user` mengklaim otomatis |
| Premium diubah dari client | Tidak ada policy update `profiles` untuk peserta; hanya service_role/admin |
| Realtime membocorkan profil lain | RLS `profil sendiri` tetap berlaku; channel difilter `id` milik user |

## Keadaan tampilan
- **Kartu harga**: skeleton (Suspense), error + tombol "Coba muat harga", kosong (harga belum diatur), sukses.
- **Tombol/modal**: loading/disabled saat membuka checkout; pesan error ramah (`role="alert"`).
- **Halaman menunggu**: memeriksa (loading), menunggu (instruksi + CTA), galat (coba lagi), aktif (redirect).
- Toast belum dipakai di alur ini; umpan balik memakai status inline + redirect. Error teknis tidak ditampilkan ke user.

## Status setup (2026-12-20)
- [x] UI dashboard, modal, dan halaman menunggu pembayaran
- [x] Migration `0002_realtime_profiles.sql` diterapkan ke remote
- [x] Edge Function `lynk-webhook` di-deploy (`--no-verify-jwt`), lolos uji kontrak HTTP (401/200/400/405/500)
- [ ] Owner isi `NEXT_PUBLIC_LYNK_CHECKOUT_URL` dengan link checkout Lynk Paket Lengkap yang asli (saat ini placeholder)
- [ ] Owner isi URL webhook di dashboard Lynk + kirim/isi `LYNK_MERCHANT_KEY`
- [ ] Owner klik Test URL → catat nama event & path payload; agent set `LYNK_EVENT_SUKSES` + sesuaikan path bila perlu
- [ ] Transaksi uji nyata dan verifikasi alur end-to-end (bayar → menunggu → dashboard premium)

## Cara uji
1. Pastikan `NEXT_PUBLIC_LYNK_CHECKOUT_URL` sudah link asli, lalu `npm run dev`.
2. Login sebagai peserta non-premium → dashboard menampilkan kartu Paket Lengkap + harga dari `pengaturan`.
3. Klik **Beli Paket Lengkap** → modal menampilkan email akun; klik **Lanjut ke pembayaran** cepat berkali-kali → hanya satu tab checkout terbuka (klik kedua diabaikan karena tombol disabled/ref guard).
4. Kembali ke tab web → sudah di `/menunggu-pembayaran`; status memeriksa lalu menunggu.
5. (Setelah setup webhook) selesaikan pembayaran dengan email sama → halaman menunggu otomatis redirect ke dashboard dan badge berubah **Premium**; coba refresh.
6. Simulasi Realtime terputus (blokir websocket) → dalam ≤5 detik polling tetap mendeteksi premium dan redirect.
7. Webhook: kirim dobel → respons kedua `duplikat`, `premium_sampai` tidak bertambah; signature palsu → 401.
8. Bayar dulu dengan email yang belum terdaftar → status `menunggu_daftar`; daftar dengan email itu → premium langsung aktif.
