# 2026-12-20 — Integrasi Fase 5 (bagian 1: Bank Soal, Import CSV, Pengaturan)

## Konteks
Melanjutkan integrasi setelah Fase 4 dan setup Supabase/Lynk.

## Keputusan atau temuan
- Migration `0005_manajemen_soal.sql` diterapkan: kolom `kode/level/status/sumber/updated_at` di `soal`, unique `tryout_soal(soal_id)`, realtime `transaksi`, `harga_eceran=5000`, policy baca bucket `soal` untuk authenticated, RPC `terapkan_transaksi_manual` (admin, idempoten).
- Bank Soal: CRUD via server action tervalidasi Zod, kode otomatis, opsi di-upsert per `(soal_id,label)`, konflik `updated_at` mengembalikan pesan minta muat ulang (teruji).
- Import: CSV server-side dengan parser kutip/newline, validasi per baris, duplikat dalam file & bank, laporan gagal, insert massal + opsi; status hasil import `siap`. Excel `.xlsx` belum didukung.
- Pengaturan: baca/tulis `ambang_batas`, `harga_paket`, `harga_eceran`, `premium_berlaku_sampai` + cek konflik; harga Paket Lengkap 69.000 tersimpan.
- Gambar soal masih input URL; upload file ke Storage belum diaktifkan.
- Verifikasi: create/edit/konflik soal, import 2 valid + 2 gagal, simpan pengaturan, cleanup data uji; lint/typecheck/build.

## Alasan
- Admin butuh CRUD nyata dan proteksi konflik; import massal mempercepat pengisian bank soal.

## Langkah berikutnya
- Tryout + penyusun (pakai unique `soal_id`), transaksi Realtime + terapkan manual, user, dashboard admin nyata.
- Upload gambar ke Storage `soal` + signed URL; dukungan Excel; Paket 1 Tryout entitlement.
