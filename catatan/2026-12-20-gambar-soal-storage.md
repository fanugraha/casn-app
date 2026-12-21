# 2026-12-20 — Gambar Soal & Opsi via Storage + Signed URL

## Konteks
Owner menandai bahwa soal dan jawaban dapat berbentuk gambar; upload gambar ke Storage dan signed URL di CAT/pembahasan (butir 6 daftar kekurangan) diminta diselesaikan.

## Keputusan atau temuan
- Bucket privat `soal` + policy lama (`0004`, `0005`) sudah sesuai: tulis hanya admin (`is_admin()`), baca authenticated untuk pembuatan signed URL, limit 5 MB, MIME PNG/JPEG/WebP. Tidak perlu migration baru.
- Upload dilakukan browser admin langsung ke Storage (nama file `<uuid>.<ext>`), path DB `soal/<uuid>.<ext>`. Server memvalidasi bentuk path lewat Zod (`soal/...`, tanpa `..`, atau URL http/https lama).
- Server membuat signed URL batch berumur 6 jam di halaman admin edit, CAT, dan pembahasan; fallback tanpa gambar bila gagal.
- Pertanyaan dan opsi boleh berupa gambar saja: validasi diubah menjadi "teks atau gambar wajib ada"; CAT/pembahasan tidak merender teks kosong.
- File: `lib/gambar-soal.ts`, `components/admin/InputGambarSoal.tsx`, update `FormSoal`, `lib/validation/admin.ts`, `lib/actions/soal.ts`, halaman admin soal, halaman CAT + `CatClient`, halaman pembahasan + `PembahasanClient`.
- Verifikasi: lint/typecheck/build lolos; bucket & policy dicek di remote; uji unggah/hapus file 1x1 PNG via Supabase CLI berhasil (file uji sudah dihapus).
- Batasan: objek lama di Storage tidak otomatis dihapus saat gambar diganti/dihapus dari form (orphan); uji manual browser upload → CAT → pembahasan menunggu akun yang bisa login.

## Alasan
- Menjaga bucket tetap privat dan aman: gambar tidak pernah publik, hanya signed URL sementara; nama UUID menghindari path mudah ditebak.
- Menyimpan path (bukan URL bertanda tangan) membuat gambar tetap valid walau signed URL kedaluwarsa; tiap render membuat signed URL baru.

## Langkah berikutnya
- Uji manual browser sebagai admin (unggah/ganti/hapus gambar) dan peserta (tampil di CAT & pembahasan).
- Pertimbangkan pembersihan objek yatim (mis. saat simpan/hapus soal) dan dukungan kolom gambar pada import CSV/Excel.
