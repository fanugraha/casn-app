# UI Fase 4–6 (Tahap UI-first)

## Tujuan
Menyiapkan seluruh tampilan Fase 4 (pembahasan, tawaran, riwayat), Fase 5 (admin), dan Fase 6 (landing & halaman informasi) lebih dulu sebelum integrasi backend/database/webhook. Semua data pada layar baru memakai data contoh di `lib/data-contoh.ts` dan aksi simpan hanya menampilkan toast contoh UI.

## Daftar layar & file
### Fase 4 — Peserta
- `app/(peserta)/riwayat/page.tsx` + `loading.tsx` — riwayat pengerjaan.
- `components/riwayat/RiwayatClient.tsx` — filter Semua/Lulus/Belum lulus, kartu skor TWK/TIU/TKP, tautan hasil & pembahasan; empty state.
- `app/(peserta)/pembahasan/[sesiId]/page.tsx` + `loading.tsx` — pembahasan dengan validasi UUID.
- `components/pembahasan/PembahasanClient.tsx` — navigasi soal (klik nomor & keyboard ← →), filter kategori, grid status benar/salah/kosong, opsi ditandai, kunci jawaban, pembahasan teks biasa (tanpa HTML mentah), watermark email, toggle grid mobile.
- `components/pembahasan/PembahasanTerkunci.tsx` — state terkunci siap dipakai saat guard premium diintegrasikan.
- `components/pembahasan/PembahasanSkeleton.tsx` — skeleton.
- `app/(peserta)/hasil/[sesiId]/page.tsx` — tambah tautan pembahasan (premium), kartu `TawaranSkor` (non-premium), tautan riwayat.
- `components/hasil/TawaranSkor.tsx` — tawaran berbasis skor/ambang batas.
- `app/(peserta)/layout.tsx` — nav Dashboard & Riwayat.
- `components/premium/KartuPaketLengkap.tsx` — anchor `#paket-lengkap` untuk CTA tawaran.

### Fase 5 — Admin
- `app/admin/layout.tsx` + `components/admin/AdminNav.tsx` — navigasi admin responsif + keluar; guard `wajibAdmin` tetap berlaku.
- `app/admin/page.tsx` — ringkasan statistik, peringatan transaksi perlu cek, aksi cepat, transaksi terbaru.
- `app/admin/soal/page.tsx` + `components/admin/DaftarSoalAdmin.tsx` — pencarian, filter kategori/status, tabel, empty state.
- `app/admin/soal/baru/page.tsx`, `app/admin/soal/[soalId]/page.tsx`, `components/admin/FormSoal.tsx` — form soal + opsi A–E + nilai TWK/TIU/TKP + pembahasan + info konflik `updated_at`.
- `app/admin/soal/import/page.tsx` + `components/admin/ImportSoalClient.tsx` — unggah/taruh file, unduh template CSV, pratinjau, laporan baris gagal, status sukses.
- `app/admin/tryout/page.tsx` + `components/admin/TryoutAdminList.tsx` — daftar tryout + modal buat tryout.
- `app/admin/tryout/[tryoutId]/page.tsx` + `components/admin/PenyusunTryoutClient.tsx` — bank soal, tambah/hapus/urutkan soal, ringkasan komposisi target vs terpilih.
- `app/admin/transaksi/page.tsx` + `components/admin/TransaksiClient.tsx` — pencarian, filter status (termasuk dari query `?status=`), indikator realtime, detail modal, aksi terapkan manual contoh.
- `app/admin/user/page.tsx` + `components/admin/UserClient.tsx` — pencarian, filter premium/gratis/admin, detail modal.
- `app/admin/pengaturan/page.tsx` + `components/admin/FormPengaturan.tsx` — ambang batas, harga paket, tanggal akhir premium, info konflik `updated_at`.
- `components/admin/AdminUi.tsx`, `StatusTransaksiBadge.tsx`, `app/admin/error.tsx`, `app/admin/loading.tsx` — komponen & state bersama.
- `components/ui-ext/TautanTombol.tsx`, `Textarea.tsx`, `Select.tsx` — komponen UI tambahan mengikuti token owner.

### Fase 6 — Publik
- `app/page.tsx` — landing: hero + pratinjau CAT, fitur, alur, harga (Gratis vs Paket Lengkap), FAQ, CTA, komposisi soal; metadata SEO.
- `components/public/SitusHeader.tsx`, `SitusFooter.tsx` — header/footer bersama.
- `app/(public)/layout.tsx` — jadi shell publik; `login` & `daftar` dibungkus `max-w-sm`.
- `app/(public)/syarat/page.tsx`, `app/(public)/refund/page.tsx` — halaman informasi.
- `app/(public)/kontak/page.tsx` + `components/public/FormKontak.tsx` — form kontak UI + info.

### Data & format
- `lib/data-contoh.ts` — semua fixture UI Fase 4–6.
- `lib/format.ts` — `formatTanggal`, `formatTanggalWaktu` (zona Asia/Jakarta) di samping `formatRupiah`.

## Status integrasi
- **Belum diintegrasikan:** query Supabase untuk riwayat/pembahasan/admin, RPC `lihat_pembahasan`, guard premium di halaman pembahasan, upload gambar storage, import CSV/Excel nyata, editor susunan tryout ke `tryout_soal`, Realtime transaksi, aksi transaksi/user/pengaturan, kirim form kontak.
- Saat integrasi: ganti `lib/data-contoh.ts` dengan query/RPC; pertahankan validasi Zod di server, sanitasi pembahasan, watermark email, signed URL gambar, cek `updated_at` (konflik → minta muat ulang), Realtime transaksi, dan tombol aksi disabled+loading.
- Halaman pembahasan saat ini terbuka untuk user login karena memakai data contoh; **wajib** pasang cek premium + RPC `lihat_pembahasan` di server saat integrasi.

## Cara uji (tahap UI)
1. `npm run lint && npm run typecheck && npm run build`.
2. Login sebagai admin → buka `/admin` dan semua menu; coba cari/filter, buat tryout (modal), buka penyusun tryout (tambah/urutkan/hapus), transaksi `?status=perlu_cek` → Detail → Terapkan manual, form pengaturan → Simpan.
3. Login peserta → `/riwayat` filter, `/pembahasan/<uuid>` filter & keyboard ← →, `/hasil/<sesiId>` lihat kartu tawaran/tautan.
4. Publik → `/`, `/syarat`, `/refund`, `/kontak` (form validasi & sukses contoh), cek tampilan mobile.
