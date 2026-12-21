# Audit Impeccable — UI Publik

## Alat
- Repo: `https://github.com/pbakaus/impeccable` (Apache-2.0), skill/CLI "design vocabulary for coding agents".
- Perintah yang dipakai (tanpa API key):
  - `npx impeccable detect app components lib --json` — scan source (regex/slop patterns).
  - `npx impeccable detect <url> --json` — scan halaman ter-render desktop 1280×800.
  - `npx impeccable detect --viewport 390x844 <url> --json` — scan mobile.
- Rute URL yang dipindai: `/`, `/login`, `/daftar`, `/kontak`, `/syarat`, `/refund`. Halaman admin/peserta ber-guard tidak bisa dipindai URL tanpa sesi; scan source `app components lib` tetap mencakup file-nya.

## Hasil sebelum perbaikan (URL publik)
- 19 temuan desktop: 11 `undersized-ui-text`, 1 `low-contrast` (4.3:1), 1 `overused-font` (Geist), 3 `straggler` (advisory), 1 `overused-font` lain di `/login` & `/kontak`.
- Mobile: `nested-cards` pada kotak info di `/refund`.

## Perbaikan yang diterapkan
1. **Font utama diganti** dari Geist (flag `overused-font`) menjadi **Source Sans 3** lewat `next/font/google`; token `--font-sans` di `app/globals.css`. Mono tetap Geist Mono.
2. **Kontras:** `Badge` tone `neutral` dari `text-neutral-500` ke `text-neutral-600` (lolos 4.5:1 di atas `bg-neutral-100`); teks sel grid pratinjau CAT yang belum dikerjakan ikut `text-neutral-600`.
3. **Ukuran teks fungsional:** angka grid pratinjau hero dari 10px → 11px.
4. **Menghapus pola AI:**
   - Kicker/eyebrow kecil di atas heading landing (`Fitur`, `Alur`, `Paket`, `FAQ`) dan halaman legal (`Informasi`) dihapus; heading berdiri sendiri.
   - Kartu fitur: angka di dalam tile rounded-square di atas heading diganti nomor inline di samping heading (`01 Judul`).
5. **Tipografi:** `h1–h4 { text-wrap: balance }`, `p, li { text-wrap: pretty }` untuk mengurangi baris orphan/straggler.
6. **Nested card:** kotak info di `/refund` diubah menjadi panel tint tanpa border tambahan.
7. **Kualitas rute:** halaman dinamis admin (`/admin/transaksi`, `/admin/soal/[soalId]`, `/admin/tryout/[tryoutId]`) ditambah `export const instant = false` agar tidak memicu error URL-data Next.js saat navigasi.

## Hasil sesudah perbaikan
- Scan source `app components lib`: **0 temuan**.
- Scan URL desktop 6 rute publik: **0 temuan**.
- Scan URL mobile 390×844 6 rute publik: **0 temuan**.
- `npm run lint`, `npm run typecheck`, `npm run build` lolos.

## Catatan
- Temuan `overused-font` adalah aturan gaya Impeccable, bukan pelanggaran aksesibilitas; perubahan font adalah keputusan desain yang dicatat di `docs/KEPUTUSAN.md`.
- Saat halaman admin/peserta diubah lagi, jalankan ulang `npx impeccable detect` untuk rute publik dan `--viewport 390x844` untuk mobile; untuk halaman ber-guard gunakan scan source atau CDP (`--cdp`) bila sesi browser tersedia.
