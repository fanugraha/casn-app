# 2026-12-20 — Selaraskan Tampilan dengan kelasxtra-frontend

## Konteks
Owner meminta tampilan web disamakan dengan repo `fanugraha/kelasxtra-frontend` (dan benchmark "Al Faiz" yang disebut di theme repo: maroon + amber).

## Keputusan atau temuan
- Repo referensi adalah React 19 + Vite + Tailwind v4; stack project tetap Next.js + Supabase, yang diadopsi hanya desain/token/komponen visual.
- Token diadopsi dari `src/styles/theme.css`: brand maroon 50–900, neutral slate 50–700, gold, radius control 0.75rem/card 1rem; font display Plus Jakarta Sans (dari Landing) + body Source Sans 3; heading memakai font display.
- Navbar & footer publik jadi maroon gelap dengan garis aksen amber, wordmark dua warna, nav putih/amber.
- Landing: hero maroon gelap + highlight amber, CTA amber/border putih, kartu rounded-2xl, kartu Paket Lengkap dengan aksen oranye, section headings brand-700 extrabold.
- Login & daftar dipindah ke `app/(auth)` dengan layout split-screen maroon (`brand-700` kiri, `brand-600` kanan), input putih, tombol `warning-600`, tombol Google glass, ikon mata password.
- Header peserta/admin jadi maroon gelap dengan nav aktif amber; background halaman `neutral-50`; lebar konten diperbesar; tombol varian `warning`, `glass`, `amber`; Input/InputPassword punya mode gelap.
- Verifikasi: lint/typecheck/build lolos; halaman `/`, `/login`, `/daftar`, legal 200; screenshot landing & login sesuai arah referensi.

## Alasan
- Konsistensi brand dengan produk Kelasxtra/Al Faiz yang sudah dimiliki owner.

## Langkah berikutnya
- Sisa integrasi: upload gambar Storage + signed URL, Excel `.xlsx`, Paket 1 Tryout entitlement, uji transaksi Lynk nyata, deploy Vercel.
