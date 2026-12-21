# 2026-12-20 — Kurasi manajemen soal

## Konteks
Owner meminta kurasi manajemen soal yang rapi dengan benchmark aplikasi serupa; aturan tiap paket soal harus berbeda (1 paket eceran = 1 tryout).

## Keputusan atau temuan
- Benchmark: item banking (Ans/LAMS/Moodle/Uptake) menekankan pemisahan bank vs paket, metadata (kode, kategori, level, status, versi, pemakaian), lifecycle Draf→Review→Siap→Terpakai→Arsip, deteksi duplikat, dan paket aktif beku. Aplikasi tryout lokal (Master Education/Newus, Bimbel Aparatur, UrClass, e-ujian) memisahkan bank soal, paket tryout, arsip, kategori/level, import tervalidasi per baris.
- Aturan disepakati arah: 1 soal hanya boleh masuk 1 paket (`unique tryout_soal(soal_id)` saat integrasi); paket aktif/sudah dijual dibekukan; hanya soal berstatus Siap yang bisa dipakai.
- UI yang diperbarui: Bank Soal punya ringkasan stok, filter kategori/status/level/pemakaian, kolom kode/level/status/dipakai-di; Form Soal punya pilihan level & status; Penyusun Tryout mengunci soal yang sudah dipakai paket lain; Import menampilkan contoh error duplikat lintas paket.
- Rancangan lengkap + kebutuhan migration dicatat di `docs/fitur/manajemen-soal.md`.

## Alasan
- Mencegah soal sama muncul di dua paket eceran, menjaga keadilan nilai dan konsistensi pembahasan, serta memudahkan admin melihat stok siap pakai.
- Pemisahan bank dan paket memungkinkan import massal dan audit tanpa mengubah format pengerjaan peserta.

## Langkah berikutnya
- Integrasi: tambah kolom metadata soal + unique `tryout_soal(soal_id)`, validasi server, status paket draf/aktif/arsip, paket aktif beku, audit log, aksi massal/arsip, deteksi duplikat teks ternormalisasi.
- Siapkan kebutuhan stok: 110 soal unik per paket (330 untuk 3 paket).
