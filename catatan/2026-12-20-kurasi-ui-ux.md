# 2026-12-20 — Kurasi UI/UX tahap UI

## Konteks
Owner meminta UI/UX nyaman, berbasis riset, dan dikurasi ulang sebelum integrasi backend.

## Keputusan atau temuan
- Riset: WCAG 2.2/WCAG2Mobile (target sentuh, fokus terlihat, kontras, error form), pedoman exam runner (header sticky timer/progres, opsi border+isian+status, grid nomor dengan penanda non-warna, Escape menutup panel), pedoman admin dashboard (tabel kolom pertama identitas record, filter & jumlah hasil jelas, empty state dengan reset, error ringkas).
- Perbaikan: skip link global + `id="konten-utama"`, outline fokus konsisten, header peserta dua baris + tab Dashboard/Riwayat, menu landing mobile, tabel transaksi & bank soal diurutkan ulang, jumlah filter `aria-live`, RingkasanGalat (fokus otomatis) di form soal/pengaturan/kontak + inline error, pembahasan menutup grid mobile saat memilih nomor + live region, GridNomor menambah titik non-warna untuk ragu, panel nomor CAT bisa ditutup Escape, CTA landing ke `/daftar?next=/dashboard`, tanggal premium landing dari data.
- Dilaporkan di `docs/fitur/ui-ux-audit.md`; verifikasi lint/typecheck/build + cek mobile 390px semua rute tanpa overflow/error + uji skip link & validasi.

## Alasan
- Pengguna CAT sering di HP: navigasi harus satu jangkauan, status tidak boleh bergantung warna saja, dan jawaban/error harus mudah dipahami.
- Operator admin bekerja dengan tabel dan form berulang: urutan kolom, hitungan hasil, dan pemulihan error mempercepat tugas.

## Tambahan 2026-12-20 — Audit Impeccable
- Owner meminta memakai `pbakaus/impeccable`. Dijalankan `npx impeccable detect` untuk source + URL publik desktop/mobile.
- Temuan publik awal 19 (desktop) + nested card mobile; diperbaiki: font Geist→Source Sans 3, kontras Badge neutral/delta grid, teks 10px→11px, kicker/eyebrow & tile nomor landing dihapus, text-wrap balance/pretty, nested card refund diratakan, `instant=false` rute dinamis admin.
- Hasil akhir: scan source 0, URL publik desktop 0, mobile 0; lint/typecheck/build lolos. Detail `docs/fitur/impeccable-audit.md`.

## Langkah berikutnya
- Saat integrasi: pertahankan filter di URL (persistensi), focus return modal, dan guard premium pembahasan.
- Commit/merge branch `ui-fase-4-6` menunggu persetujuan owner.
