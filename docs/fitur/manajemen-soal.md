# Manajemen Soal — Kurasi & Benchmark

## Tujuan
Merancang pengelolaan bank soal dan paket soal yang rapi, aman, dan sesuai aturan **tiap paket soal harus berbeda** (1 tryout = 1 paket soal; 1 soal hanya boleh dipakai di 1 paket).

## Benchmark singkat
- **Item banking / LMS (Ans KU Leuven, LAMS, Moodle, Uptake, FastTest):** pisahkan bank soal dari paket/kuis; simpan metadata (kode item permanen, kategori/blueprint, level, status, versi, sumber, pemakaian); lifecycle Draf → Review → Disetujui/Siap → Terpakai → Arsip; deteksi duplikat; paket yang sudah dipakai membekukan snapshot soal; perubahan besar membuat versi baru.
- **Aplikasi tryout lokal (Master Education/Newus, Bimbel Aparatur, UrClass, e-ujian):** bank soal + paket tryout + arsip terpisah; kategori & level kesulitan; import Excel dengan validasi per baris (termasuk gambar, rich text, bobot TKP); role admin terpisah; audit aktivitas; laporan stok/analitik.
- **Keputusan untuk proyek ini:** tetap utamakan aturan ketat unik antar paket (bukan reuse/random lintas paket) karena paket eceran dijual sebagai paket tertentu. Randomisasi soal tidak dipakai dulu.

## Model konseptual
1. **Bank Soal** = gudang soal yang dikelola admin, tidak dijual langsung.
2. **Paket Soal (Tryout)** = komposisi 110 soal (TWK 30, TIU 35, TKP 45) yang menjadi satu tryout; inilah yang gratis/eceran/Paket Lengkap jual.
3. **Eceran** menjual akses 1 paket/tryout pilihan + pembahasannya.

## Metadata soal (wajib di bank)
| Field | Isi |
|---|---|
| Kode item | permanen & unik, mis. `TWK-0001` |
| Kategori | TWK / TIU / TKP |
| Sub topik | daftar tetap (bukan teks bebas) |
| Level | mudah / sedang / sulit |
| Status | draf / review / siap / arsip |
| Dipakai di | ID paket/tryout atau kosong (tersedia) |
| Pertanyaan, gambar | teks soal + gambar (unggah ke Storage privat `soal`, tampil via signed URL; boleh gambar saja) |
| Opsi A–E + nilai | aturan TWK/TIU satu opsi 5, sisanya 0; TKP 1–5 |
| Pembahasan, sumber | teks pembahasan + referensi (opsional) |
| Audit | dibuat/diubah oleh siapa & kapan; versi |

Istilah (sub topik, level, status) memakai nilai tetap agar filter/statistik konsisten.

## Lifecycle & aturan
- **Draf** → **Review** → **Siap** → **Terpakai** (terkunci di satu paket) → **Arsip**.
- Hanya soal **Siap** yang bisa ditambahkan ke paket.
- **Unik dalam paket:** tidak ada soal/nomor ganda (`PK tryout_soal` + unique `(tryout_id, nomor)` — sudah ada).
- **Unik antar paket:** `unique (soal_id)` pada `tryout_soal`; 1 soal hanya milik 1 paket. Bank menandai “Dipakai di {paket}” dan mengunci tombol tambah di paket lain.
- **Paket aktif/sudah dijual bersifat beku:** soal, kunci, dan pembahasan tidak boleh diubah karena pembeli eceran membeli paket tersebut. Perbaikan besar = buat paket/versi baru atau arsipkan; perbaikan salah ketik dicatat di log.
- **Stok:** tiap paket butuh 110 soal unik, jadi 3 paket butuh 330 soal. Admin perlu melihat stok siap per kategori (TWK/TIU/TKP) dan peringatan jika stok < target sebelum membuat paket.
- **Duplikat konten:** cek kemiripan teks (hash teks ternormalisasi) saat tambah/import, bukan hanya ID.

## Alur import CSV/Excel
1. Unduh template; kolom: `kategori, sub_topik, level, pertanyaan, opsi_a..e, nilai_a..e, pembahasan, sumber/gambar (opsional)`.
2. Upload → pratinjau dengan pemetaan kolom; validasi Zod per baris: kategori dikenal, sub topik/level dari daftar, aturan nilai TWK/TIU/TKP, panjang teks, email/URL aman.
3. Cek duplikat: di dalam file dan terhadap bank/paket lain.
4. Laporan baris gagal (bisa diunduh) + jumlah valid; import hanya baris valid.
5. Hasil import masuk berstatus **Draf** (atau Siap jika admin centang setelah review).

## Struktur menu admin yang diusulkan
- **Ringkasan** — stok soal, paket, peserta, transaksi.
- **Bank Soal** — ringkasan stok (Siap tersedia, Terpakai, Draf & review, Total), filter kategori/status/level/pemakaian, cari kode/teks/sub topik, tabel dengan kolom identitas record (Pertanyaan + kode + sub topik), preview, edit; aksi massal (arsipkan, tandai siap) saat integrasi.
- **Paket Soal (Tryout)** — daftar paket + status draf/aktif/arsip; penyusun 2 panel: bank tersedia (hanya Siap & belum dipakai paket lain) | susunan paket; progress 30/35/45 + total; peringatan stok kurang; urutkan/hapus; tombol terbitkan hanya jika lengkap.
- **Import** — wizard unggah, pratinjau laporan gagal.
- **Arsip** — paket & soal tidak aktif tetap terdokumentasi.

## Rancangan database (integrasi nanti)
- `soal`: tambah `kode text unique not null`, `level text check (...)`, `status text check (...)`, `sumber text`, `versi int default 1`, `created_by`, `updated_by`, `updated_at`.
- `tryout_soal`: tambah `unique (soal_id)` (global) — memastikan tiap paket berbeda.
- `tryout`: tambah status (`draf`/`aktif`/`arsip`) atau tetap `aktif` boolean; total/komposisi target tersimpan.
- `audit_log` (admin, aksi, entitas, entitas_id, before/after ringkas, waktu) untuk perubahan soal/paket/pengaturan.
- Validasi server (RPC/server action) tetap sumber kebenaran: tolak tambah soal tidak `siap`, soal sudah dipakai paket lain, paket sudah diterbitkan (beku), dan perubahan `updated_at` berbeda.
- Saat integrasi, `mulai_tryout`/`ambil_soal_sesi` tetap membaca `tryout_soal`; tidak perlu ubah format soal.

## Status implementasi UI (2026-12-20)
- [x] Data contoh soal punya `kode`, `level`, `status` (draf/review/siap/arsip), dan `dipakaiDi`.
- [x] Bank Soal: ringkasan stok, filter kategori/status/level/pemakaian, pencarian kode/teks, kolom identitas + status + “Dipakai di”.
- [x] Form soal: pilih level kesulitan & status; catatan hanya status Siap yang bisa masuk paket; unggah gambar soal & gambar tiap opsi ke Storage `soal` (2026-12-20, detail `docs/fitur/gambar-soal.md`).
- [x] Penyusun tryout: bank hanya menampilkan soal Siap; soal yang sudah dipakai paket lain dikunci (“Terkunci”) dan tidak bisa ditambah.
- [x] Import: template/validasi awal + contoh laporan duplikat lintas paket.
- [ ] Integrasi DB (urutan di atas), validasi server, snapshot/bekukan paket aktif, aksi massal, arsip, audit log.

## Cara uji UI
1. `/admin/soal`: coba filter status/level/pemakaian, cari kode `TIU-0002` → tampil 1 baris tersedia; cari `TIU-0001` → tampil “Dipakai di Tryout SKD CPNS — Simulasi 1”.
2. `/admin/soal/baru`: pilih level/status, isi soal + opsi → simpan menampilkan toast status yang dipilih.
3. `/admin/tryout/10000000-0000-4000-8000-000000000001`: bank hanya berisi soal Siap; soal milik paket lain berlabel “Terkunci”; soal tersedia bisa ditambah.
4. `/admin/soal/import`: pratinjau file contoh menampilkan laporan baris gagal termasuk duplikat lintas paket.
