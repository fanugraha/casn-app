# 2026-12-20 — Integrasi Fase 5 (bagian 2: Tryout & Penyusun Soal)

## Konteks
Melanjutkan integrasi Fase 5 setelah Bank Soal/Import/Pengaturan.

## Keputusan atau temuan
- Migration `0006_simpan_susunan_tryout.sql`: RPC `admin_simpan_susunan_tryout` atomik; validasi admin, konflik `updated_at`, duplikat soal, soal harus `siap`, tolak soal yang dipakai paket lain, batas target TWK 30/TIU 35/TKP 45, aktivasi hanya jika 110 lengkap; update `tryout.aktif` + `updated_at`.
- `/admin/tryout` membaca data nyata + hitungan komposisi; buat tryout baru selalu berstatus draf (modal menjelaskan aktivasi setelah 110 soal).
- Penyusun tryout memuat bank berstatus Siap, susunan tersimpan from `tryout_soal`, kunci soal milik paket lain, tambah/urutkan/hapus, checkbox aktif + tombol simpan memanggil RPC; pesan error ramah.
- Verifikasi: RPC draf `ok`; aktivasi belum lengkap ditolak `KOMPOSISI_BELUM_LENGKAP`; soal dipakai paket lain ditolak `SOAL_DIPAKAI_PAKET_LAIN`; konflik `updated_at` ditolak; buat tryout UI oke; data uji dibersihkan.
- Lint/typecheck/build lolos.

## Alasan
- Penyusunan paket harus atomik dan tidak bisa dipakai dua paket agar aturan tiap paket berbeda terjaga.

## Langkah berikutnya
- Transaksi Realtime + tombol terapkan manual (RPC sudah ada), halaman user nyata, dashboard admin nyata.
- Upload gambar ke Storage + signed URL, dukungan Excel, Paket 1 Tryout entitlement, uji end-to-end CAT.
