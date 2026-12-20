# 2026-12-20 — Fase 2 Simulasi CAT

## Konteks
Lanjutan Fase 1 di `~/Projects/web-tryout-skd`, branch `fase-2-simulasi-cat` dari `main`.

## Keputusan atau temuan
- Antrean jawaban (`lib/answer-queue.ts`): serial per sesi, gabung per `soalId`, retry backoff 1–15 detik, jeda saat offline + lanjut otomatis saat online, persist di `sessionStorage`.
- Timer dari `batas_waktu` server; saat habis kunci input, tunggu antrean, lalu `selesaikan_tryout` idempoten.
- Halaman tryout & hasil memakai Suspense + skeleton; sesi kedaluwarsa difinalisasi di server sebelum render.
- Deteksi tab ganda via BroadcastChannel heartbeat + Supabase Realtime presence per sesi.
- Lint Next 16 (react-hooks compiler rules) menolak `Date.now()`/akses ref saat render dan `setState` sinkron di effect; diperbaiki dengan `new Date()` setelah `connection()`, effect sinkronisasi ref, dan restore posisi via `setTimeout(0)`.

## Alasan
- AGENTS.md bagian 5 (bebas race condition) dan bagian 6 (4 keadaan tampilan); kunci jawaban tetap hanya lewat RPC.

## Langkah berikutnya
- Uji manual browser end-to-end butuh akun peserta + data tryout/soal uji.
- Commit Fase 2 di branch, lalu minta persetujuan owner untuk merge ke `main` + tag `fase-2`.
- Belum bisa push (remote git belum ada).
