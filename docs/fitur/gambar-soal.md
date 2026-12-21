# Gambar Soal & Opsi Jawaban (Storage + Signed URL)

## Tujuan
Admin bisa mengunggah gambar untuk **pertanyaan** dan **setiap opsi jawaban (A–E)** dari perangkat, lalu peserta melihat gambar itu di simulasi CAT dan pembahasan. Soal/opsi boleh berupa gambar saja tanpa teks (mis. gambar diagram, grafik, atau pilihan berupa gambar).

## Alur
1. **Admin** (`/admin/soal/baru` atau `/admin/soal/[id]`): pada bagian Pertanyaan atau tiap opsi, klik **Unggah gambar** → pilih file PNG/JPG/WebP (maks 5 MB).
2. Browser (sesi admin) mengunggah file langsung ke Supabase Storage bucket privat `soal` dengan nama acak `<uuid>.<ext>`; path yang disimpan di database berbentuk `soal/<uuid>.<ext>`.
3. Setelah upload berhasil, browser meminta signed URL (6 jam) hanya untuk pratinjau di form. Tombol **Ganti gambar** / **Hapus gambar** tersedia; gambar baru tersimpan ke tabel `soal`/`opsi_soal` saat **Simpan soal**.
4. **Peserta di CAT** (`/tryout/[sesiId]`): server memanggil RPC `ambil_soal_sesi`, lalu mengubah semua path `soal/...` menjadi signed URL (6 jam) sebelum halaman dirender. Gambar ditampilkan di bawah teks soal dan di dalam tombol opsi.
5. **Pembahasan** (`/pembahasan/[sesiId]`): server memanggil RPC `lihat_pembahasan`, mengubah path gambar menjadi signed URL, lalu menampilkan gambar soal + gambar opsi (dengan penanda benar/salah/dipilih).
6. **Edit soal**: halaman admin membaca `gambar_url` soal & opsi, membuat signed URL untuk pratinjau, dan menampilkan gambar lama.

## File
- `lib/gambar-soal.ts` — konstanta bucket/limit/MIME, `kunciGambarSoal`, `urlGambarHttpAman`, `petakanUrlGambarSoal` (batch signed URL), `ambilUrlGambar`.
- `components/admin/InputGambarSoal.tsx` — input file admin: validasi tipe/ukuran, upload ke bucket `soal`, pratinjau, ganti/hapus, status loading/error.
- `components/admin/FormSoal.tsx` — uploader gambar soal + gambar tiap opsi; validasi teks **atau** gambar; payload `gambarUrl` soal & opsi.
- `lib/validation/admin.ts` — `urlGambarSchema` (kosong, URL http/https, atau path `soal/...` yang aman), validasi opsi wajib teks atau gambar, pertanyaan wajib teks atau gambar.
- `lib/actions/soal.ts` — menyimpan `gambar_url` soal dan opsi ke database (upsert `opsi_soal`).
- `app/admin/soal/[soalId]/page.tsx` — query gambar opsi + signed URL pratinjau.
- `app/(peserta)/tryout/[sesiId]/page.tsx` + `components/cat/CatClient.tsx` — signed URL gambar untuk CAT; teks kosong tidak dirender.
- `app/(peserta)/pembahasan/[sesiId]/page.tsx` + `components/pembahasan/PembahasanClient.tsx` — signed URL gambar untuk pembahasan.
- `supabase/migrations/0004_storage_soal.sql` & `0005_manajemen_soal.sql` — bucket privat `soal` (5 MB; `image/png`, `image/jpeg`, `image/webp`), policy admin tulis/kelola, policy baca authenticated untuk pembuatan signed URL (sudah diterapkan).

## Keamanan
- Bucket `soal` **privat**; tidak ada URL publik. Peserta hanya menerima signed URL berumur 6 jam yang dibuat server di halaman yang sudah lolos guard login/akses.
- Upload hanya untuk admin: policy `storage.objects` mensyaratkan `is_admin()` (JWT); peserta/anonymous ditolak Storage.
- Nama file acak UUID mencegah menebak path; path di DB divalidasi Zod (`soal/...` tanpa `..`); URL `http(s)` lama tetap didukung sebagai fallback.
- Tidak memakai `dangerouslySetInnerHTML`; gambar dirender via `<img referrerPolicy="no-referrer">`; CSP `img-src` membatasi ke `https://*.supabase.co` (self/data/blob).
- Tidak ada teks gambar yang diekstrak/di-render sebagai HTML; teks tetap teks.
- Jika gambar gagal ditandatangani (file hilang/error storage), halaman tetap tampil tanpa gambar (tidak bocor detail teknis).
- Catatan: menghapus/mengganti gambar di form belum menghapus objek lama di Storage (objek yatim); dapat dibersihkan manual lewat dashboard Storage.

## Cara uji
1. Login admin → `/admin/soal/baru`.
2. Isi salah satu opsi hanya dengan gambar (teks kosong) dan opsi lain teks; isi pertanyaan dengan gambar saja → **Simpan soal** harus berhasil.
3. Coba unggah file non-gambar atau > 5 MB → muncul pesan error, tidak terunggah.
4. Buka `/admin/soal/[id]` → gambar lama tampil di pratinjau; ganti/hapus lalu simpan → perubahan tersimpan.
5. Sebagai peserta dengan tryout yang memuat soal tersebut → buka `/tryout/[sesiId]`: gambar soal & gambar opsi tampil; teks kosong tidak menyisakan ruang kosong.
6. Selesaikan tryout → buka `/pembahasan/[sesiId]`: gambar tampil di soal dan opsi, penanda benar/salah tetap muncul.
7. Sebagai peserta non-premium → `/pembahasan/[sesiId]` tetap terkunci sesuai guard akses.

## Verifikasi (2026-12-20)
- `npm run lint`, `npm run typecheck`, `npm run build` lolos.
- Bucket `soal` terverifikasi ada di remote (privat, 5 MB, PNG/JPEG/WebP) beserta policy admin + baca authenticated; uji unggah/hapus file uji lewat Supabase CLI berhasil (file uji sudah dihapus, bucket bersih).
- Uji manual browser alur upload → CAT → pembahasan menunggu akun admin/peserta yang bisa login.
