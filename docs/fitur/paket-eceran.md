# Paket Eceran — 1 Paket Soal Rp5.000

## Tujuan & model bisnis
Menambah pilihan pembelian satuan di samping model awal (1 tryout gratis + Paket Lengkap).

| Paket | Isi | Harga | Masa berlaku | Pembayaran |
|---|---|---|---|---|
| Gratis | 1 tryout gratis | Rp0 | — | — |
| **Eceran** | 1 tryout premium pilihan (110 soal) + pembahasan tryout itu | **Rp5.000** | Sampai tanggal akhir akses (sama dengan Paket Lengkap) | Link Lynk terpisah Rp5.000 |
| Paket Lengkap | Semua tryout premium + seluruh pembahasan | Rp69.000 (dari `pengaturan`) | Sampai tanggal akhir akses | Lynk |

Aturan:
- Eceran hanya membuka **satu tryout** yang dipilih peserta + pembahasan tryout tersebut; tryout premium lain tetap terkunci.
- Berlaku sampai tanggal akhir akses yang sama (`pengaturan.premium_berlaku_sampai`), bukan per 30 hari.
- Jika peserta sudah punya Paket Lengkap, tombol eceran tidak ditampilkan (semua tryout sudah terbuka).
- Harga eceran harus lebih murah dari Paket Lengkap (divalidasi di pengaturan admin).

## Alur peserta
1. Dashboard non-premium → kartu tryout premium terkunci menampilkan badge **Terkunci**, harga **1 paket soal Rp5.000**, tombol **Beli 1 Paket Rp5.000**, dan tautan **Atau ambil Paket Lengkap**. Harga dibaca dari `pengaturan.harga_eceran`.
2. Klik **Beli 1 Paket** → modal berisi judul tryout, harga, peringatan **"Bayar pakai email yang sama: {email}"**, dan penjelasan cakupan.
3. Lanjut → tab checkout Lynk dibuka (fallback `window.location.assign` bila popup diblokir) → pindah ke `/menunggu-pembayaran?jenis=satuan&tryout=<id>&judul=<judul>`.
4. Sebelum membuka checkout, web mencatat **niat beli** (`catat_niat_eceran`): satu niat aktif per peserta; memilih tryout lain mengganti niat sebelumnya (`diganti`).
5. Halaman menunggu mengecek `akses_eceran` (Realtime + polling 5 detik) dan `profiles.premium_sampai`; redirect dashboard saat aktif.
6. Webhook Lynk → `proses_pembayaran`: nominal ≥ harga eceran dan < harga Paket Lengkap diklasifikasikan `eceran`; dicocokkan dengan niat beli aktif peserta → `akses_eceran` dibuat otomatis (idempoten via `ref_id`).
7. Dashboard menandai tryout yang sudah dibeli sebagai **1 Paket Soal** dan tombolnya berubah menjadi **Mulai/Lanjutkan**. `/paket-saya` menampilkan daftar paket 1 tryout aktif; `/transaksi` menampilkan produk & judul tryout.
8. Pembahasan (`/pembahasan/[sesiId]`) dan tombol "Buka pembahasan" di halaman hasil terbuka untuk pemilik sesi yang premium **atau** punya akses eceran untuk tryout sesi itu.

## File
- `components/premium/TombolBeliEceran.tsx` — tombol + modal konfirmasi email + anti dobel klik; membuka tab checkout lebih dulu lalu memanggil server action `catatNiatEceran`.
- `components/dashboard/DaftarTryout.tsx` — aksi eceran per tryout premium terkunci, membaca `akses_eceran` + `pengaturan.harga_eceran`; 4 keadaan (Suspense/skeleton, harga kosong, gagal muat + coba lagi, sukses).
- `app/(peserta)/dashboard/page.tsx` — meneruskan email + URL checkout eceran.
- `components/premium/MenungguPembayaran.tsx` + `app/(peserta)/menunggu-pembayaran/page.tsx` — dukungan query `jenis=satuan&tryout=...&judul=...`; pantau `akses_eceran` + `profiles` (Realtime + polling 5 detik).
- `app/(peserta)/hasil/[sesiId]/page.tsx` — tombol pembahasan untuk premium atau pemilik akses eceran tryout tersebut.
- `app/(peserta)/pembahasan/[sesiId]/page.tsx` + `components/pembahasan/PembahasanTerkunci.tsx` — guard pembahasan premium/eceran lewat server + RPC.
- `app/(peserta)/paket-saya/page.tsx` — daftar Paket Lengkap + Paket 1 Tryout aktif.
- `app/(peserta)/transaksi/page.tsx`, `app/(peserta)/transaksi/[refId]/page.tsx`, `components/transaksi/*` — produk & judul tryout pada riwayat/status.
- `components/admin/TransaksiClient.tsx`, `app/admin/transaksi/page.tsx` — kolom produk + tryout, dukungan transaksi eceran perlu cek.
- `lib/actions/pembayaran.ts` — server action `catatNiatEceran` (Zod UUID, panggil RPC).
- `lib/actions/transaksi.ts` — pesan ramah untuk `USER_TIDAK_ADA`, `TRYOUT_TIDAK_DIKETAHUI`, `NOMINAL_TIDAK_CUKUP`.
- `lib/validation/admin.ts` — validasi harga eceran < harga Paket Lengkap.
- `supabase/migrations/0008_paket_eceran.sql` — skema & RPC lengkap (lihat di bawah).
- `types/database.ts` — tipe hasil generate ulang.

## Database & RPC (migration `0008_paket_eceran.sql`)
- `transaksi.jenis` (`paket_lengkap` | `eceran` | `tidak_diketahui`) + `transaksi.tryout_id` (FK `tryout`).
- Tabel `akses_eceran (user_id, tryout_id, transaksi_id, berlaku_sampai)` unik `(user_id, tryout_id)`; RLS peserta hanya baca miliknya, tulis hanya lewat RPC/definer; masuk publikasi Realtime.
- Tabel `pesanan_eceran` (niat beli; satu baris `menunggu` per peserta) — RLS baca milik sendiri; tulis lewat RPC `catat_niat_eceran`.
- `punya_akses_eceran(uid, tryout_id)` — helper internal (tidak dapat dipanggil peserta).
- `catat_niat_eceran(tryout_id)` — peserta (authenticated); menolak tryout gratis, mengembalikan `sudah_premium`/`sudah_akses`, mengganti niat lama.
- `proses_pembayaran` — klasifikasi produk dari nominal:
  - `jumlah >= harga_paket` → `paket_lengkap` (`pending_user` seperti sebelumnya);
  - `harga_eceran <= jumlah < harga_paket` → `eceran`; bila ada niat beli aktif peserta → `pending_user` + `tryout_id`, lalu diterapkan; bila tidak ada → `perlu_cek` (admin);
  - nominal kurang/email kosong → `perlu_cek` dengan `jenis = tidak_diketahui`.
- `terapkan_transaksi_pending` — loop transaksi `pending_user` milik email: paket lengkap → `profiles.premium_sampai`; eceran → upsert `akses_eceran` + tutup niat beli (eceran tanpa `tryout_id` dibiarkan `pending_user` untuk dipilih di `/aktivasi`).
- `klaim_eceran_pending(ref_id, tryout_id)` (migration `0010`) — peserta login mengklaim transaksi eceran `pending_user` tanpa tryout (pembelian langsung Lynk) untuk satu tryout non-gratis; cek email akun, kunci baris, idempoten.
- `proses_pembayaran` (migration `0010`): eceran tanpa niat beli website → `pending_user` tanpa tryout (bukan `perlu_cek`), status respons `menunggu_pilih_tryout`/`menunggu_daftar`; pembeli memilih tryout di halaman `/aktivasi` (lihat `docs/fitur/aktivasi-lynk.md`).
- `terapkan_transaksi_manual` — sadar produk: menentukan jenis dari nominal bila belum jelas; eceran butuh akun terdaftar + tryout dari transaksi/niat aktif; menolak dengan kode jelas bila tidak bisa.
- `mulai_tryout` — izin jika `tryout.gratis` **atau** `is_premium` **atau** `punya_akses_eceran`.
- `lihat_pembahasan` — izin pemilik sesi selesai jika `is_premium` **atau** `punya_akses_eceran(tryout sesi)`.

## Keamanan & race condition
- Status akses hanya dihitung server/DB; tidak ada logika entitlement di client.
- RLS aktif di `akses_eceran` & `pesanan_eceran`; peserta tidak bisa insert/update langsung (diuji).
- Niat beli diserialkan per user (`select ... for update` di profil) dan unik sebagian `(user_id) where status='menunggu'`, sehingga klik ganda tidak membuat dua niat aktif.
- Tombol beli memakai ref guard + disabled/loading; tab checkout dibuka sinkron dalam klik agar tidak diblokir popup blocker; bila pencatatan gagal tab ditutup dan pesan ditampilkan.
- Checkout URL divalidasi hanya `http:`/`https:`.
- Webhook tetap idempoten via `ref_id` unik; payload & signature diverifikasi sebelum RPC. Klasifikasi produk dilakukan di DB (server).
- Ambiguitas (nominal kurang, produk tidak jelas) → status `perlu_cek`, tidak pernah mengaktifkan akses otomatis. Eceran tanpa niat beli website bukan lagi `perlu_cek`: disimpan `pending_user` tanpa tryout dan pembeli memilih tryout lewat `/aktivasi` (email harus sama dengan email pembayaran; dikunci `FOR UPDATE` + cek kepemilikan).
- Niat beli hanya satu aktif per peserta; bila peserta membuka checkout tryout lain sebelum membayar yang pertama, pembayaran pertama dapat tercatat untuk tryout terbaru. Ini batasan link Lynk generik; transaksi yang tidak cocok tetap bisa dikoreksi admin lewat `perlu_cek`/manual.
- Pembahasan tetap dicek dua lapis: halaman server + RPC `lihat_pembahasan`.

## Verifikasi (2026-12-20)
- Migration `0008` diterapkan ke remote; `types/database.ts` digenerate ulang.
- Uji SQL dalam transaksi rollback (38 skenario) lolos: `mulai_tryout` terkunci tanpa akses, `catat_niat_eceran` mengganti niat, RLS insert/select ditolak, webhook eceran mencocokkan niat → akses aktif, duplikat `ref_id`, eceran tanpa niat → `perlu_cek`, admin manual tanpa niat ditolak / dengan niat berhasil, pembahasan hanya untuk tryout berakses, paket lengkap tetap aktif, nominal kurang → `perlu_cek`, email belum daftar paket → `menunggu_daftar`, premium menolak niat eceran.
- `npm run lint`, `npm run typecheck`, `npm run build` lolos.

## Yang masih menunggu owner
- Isi `NEXT_PUBLIC_LYNK_CHECKOUT_URL_SATUAN` dengan link Lynk eceran Rp5.000 (sudah ada di `.env.example` & README); bila kosong tombol eceran menampilkan pesan belum diatur.
- Webhook Lynk nyata: pastikan payload `jumlah` yang dibaca handler cocok dengan Rp5.000 (pakai `customerPay`/`grandTotal` yang sama seperti Paket Lengkap), lalu uji transaksi eceran nyata & dobel kirim.
- Uji manual browser: beli eceran → halaman menunggu → akses aktif → kerjakan → pembahasan; cek halaman mobile.

## Cara uji manual
1. Login sebagai non-premium → dashboard menampilkan tombol **Beli 1 Paket Rp5.000** pada tryout premium terkunci.
2. Klik cepat berkali-kali → hanya satu tab checkout terbuka; bila `NEXT_PUBLIC_LYNK_CHECKOUT_URL_SATUAN` kosong muncul pesan ramah tanpa membuka URL.
3. Bayar dengan email yang sama → halaman menunggu mendeteksi `akses_eceran` (Realtime/polling) dan redirect ke dashboard; tombol tryout berubah menjadi bisa dikerjakan.
4. Selesaikan tryout → halaman hasil menampilkan **Buka pembahasan**; buka pembahasan → semua soal tampil.
5. Tryout premium lain tetap terkunci; `/paket-saya` menampilkan Paket 1 Tryout; `/transaksi` menampilkan produk 1 Paket Soal + judul tryout.
6. Admin → `/admin/transaksi`: transaksi eceran menampilkan produk + tryout; transaksi ambigu berstatus `perlu_cek` dan bisa diterapkan manual.
