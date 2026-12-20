# AGENTS.md — Web Tryout SKD CPNS

Instruksi untuk AI coding agent. Baca **seluruh** file ini sebelum menulis kode.

---

## 1. Produk
Web tryout **SKD CPNS** dengan simulasi CAT.
- **Model bisnis:** 1 tryout gratis + 1 produk berbayar **"Paket Lengkap"** (sekali bayar, aktif sampai tanggal tetap).
- **Pembayaran:** checkout di Lynk.id → webhook → premium aktif otomatis. Tidak ada gateway lain, tidak ada langganan.
- **Bahasa UI:** Bahasa Indonesia, santai dan jelas.
- **Jangan menambah fitur di luar dokumen ini.** Ide baru → catat di `docs/IDE.md`.

## 2. Tech Stack
| Bagian | Pilihan |
|---|---|
| Web | Next.js (App Router) + TypeScript strict |
| UI / Styling | **Library UI milik owner:** Tailwind CSS v4 + token desain owner di `app/globals.css` (dari proyek kelasxtra/karyaalamjogja); komponen dasar React di `components/ui-ext/` |
| Validasi | Zod (form, server action, payload webhook) |
| DB & Auth | Supabase (Postgres, Auth email + Google, Storage, Realtime) via `@supabase/ssr` |
| Webhook | Supabase Edge Function (Deno) |
| Deploy | Vercel + Supabase |

### Aturan styling
1. **Wajib memakai library UI milik owner** di atas. Sebelum membuat komponen, cek komponen yang sudah tersedia di library itu.
2. **Dilarang** memasang library UI/komponen lain (shadcn, MUI, Chakra, dll.) tanpa izin owner.
3. Komponen yang tidak tersedia di library → buat di `components/ui-ext/` **mengikuti token desain library** (warna, spacing, radius, tipografi). Jangan hardcode warna/ukuran.
4. Jika nama library di atas masih `<<ISI ...>>` → **berhenti dan tanya owner** sebelum Fase 0.

## 3. File Sumber Kebenaran
- `supabase/migrations/0001_schema.sql` — tabel, RLS, RPC. Perubahan skema = **migration baru**.
- `supabase/functions/lynk-webhook/index.ts` — handler webhook Lynk.

---

## 4. Keamanan (wajib, tidak bisa ditawar)

### 4.1 Data & akses
1. **Kunci jawaban rahasia.** Sisi peserta **tidak boleh** `select` tabel `soal`/`opsi_soal`. Hanya lewat RPC: `mulai_tryout` · `ambil_soal_sesi` · `simpan_jawaban` · `selesaikan_tryout` · `lihat_pembahasan`.
2. **Otorisasi selalu di server.** Status premium, role admin, dan kepemilikan sesi dicek di server/DB. UI yang disembunyikan **bukan** pengaman.
3. `/admin/*` dicek role admin di **middleware dan layout server**. Setiap server action admin cek ulang role.
4. **Status premium** hanya diubah webhook atau admin.
5. **RLS aktif di semua tabel.** Tabel baru wajib punya RLS + policy di migration yang sama.

### 4.2 Secret
6. Service role key & `LYNK_MERCHANT_KEY` hanya di server/Edge Function. Tidak pernah di client, `NEXT_PUBLIC_*`, log, atau pesan error.
7. Validasi env saat start (Zod); app gagal start jika env wajib kosong.
8. Jangan commit `.env*` (kecuali `.env.example`), key, atau data user asli.

### 4.3 Input & output
9. Semua input (form, query param, server action, payload webhook) divalidasi **Zod** di server.
10. Konten soal/pembahasan dirender sebagai teks/markdown **tersanitasi**. `dangerouslySetInnerHTML` hanya setelah sanitasi (DOMPurify/rehype-sanitize).
11. Pesan error ke user: ramah & umum. Detail teknis hanya di log server.

### 4.4 Webhook
12. Verifikasi `X-Lynk-Signature` dengan perbandingan *timing-safe*; tolak jika tidak cocok.
13. Idempoten via `ref_id` unik (sudah di DB). Jangan proses ulang.
14. Log payload tanpa data sensitif di luar email.

### 4.5 Infrastruktur
15. Security headers di `next.config`: CSP, `X-Frame-Options: DENY`, `Referrer-Policy`, `X-Content-Type-Options`, HSTS.
16. Storage bucket `soal`: tulis hanya admin; baca via signed URL untuk gambar pembahasan.
17. Aktifkan rate limit & CAPTCHA bawaan Supabase Auth; batasi frekuensi server action sensitif.
18. `npm audit` tanpa temuan *high/critical* sebelum merge fase.

---

## 5. Bebas Race Condition (wajib)

Prinsip: **server/DB adalah sumber kebenaran; operasi harus idempoten dan aman dipanggil berulang.**

| Kasus | Risiko | Aturan |
|---|---|---|
| Klik opsi cepat beruntun | Request datang tidak berurutan, jawaban lama menimpa yang baru | **Antrean per sesi** di client: kirim `simpan_jawaban` satu per satu (serial). Jika opsi soal yang sama diklik lagi saat antre, gabungkan → kirim yang **terakhir** saja. |
| Koneksi putus saat menjawab | Jawaban hilang | Antrean disimpan di memori + `sessionStorage`; retry dengan backoff; tampilkan status "tersimpan / menyimpan / gagal". |
| Timer habis bersamaan klik "Selesai" | Penilaian dobel | `selesaikan_tryout` idempoten (DB sudah `where selesai_at is null`). Client: kunci tombol setelah diklik, **tunggu antrean jawaban kosong** dulu, baru panggil selesai. |
| Dobel klik "Mulai Tryout" / buka 2 tab | 2 sesi aktif | Unique index sudah mencegah. Client: tombol disabled saat proses; jika error unik → panggil ulang `mulai_tryout` (akan mengembalikan sesi yang ada). |
| Sesi dibuka di 2 tab/perangkat | Jawaban saling timpa | Halaman CAT berlangganan Realtime/BroadcastChannel; jika sesi aktif di tab lain → tampilkan peringatan "Ujian sedang dibuka di tab lain". |
| Webhook dobel / bersamaan daftar akun | Premium diterapkan dobel / terlewat | Sudah ditangani DB (ref_id unik, update idempoten). Jangan tambah logika premium di sisi Next.js. |
| Dobel klik "Beli" | Banyak tab checkout | Tombol disabled + debounce. |
| Admin edit data bersamaan | Data tertimpa diam-diam | Form admin kirim `updated_at` lama; tolak jika berbeda dan minta muat ulang. |

Aturan umum:
- Tombol aksi **selalu** disabled + indikator loading selama proses.
- Batalkan request yang tidak relevan saat pindah halaman (`AbortController`).
- Jangan pernah mengandalkan state client untuk keputusan yang menyangkut uang, skor, atau akses.

---

## 6. Tampilan Dinamis (wajib)
1. **Setiap data async punya 4 keadaan:** loading (skeleton), kosong, error (dengan tombol coba lagi), sukses.
2. **Streaming & Suspense** untuk halaman data (dashboard, riwayat, admin).
3. **Optimistic UI** untuk aksi cepat (pilih jawaban, tandai ragu), dengan rollback jika gagal.
4. **Realtime Supabase** untuk:
   - Status premium di halaman menunggu pembayaran (berlangganan perubahan `profiles` milik user; fallback polling 5 detik)
   - Daftar transaksi di admin
5. **Responsif mobile-first.** Halaman CAT nyaman dipakai di HP (grid nomor bisa dibuka/tutup, tombol cukup besar).
6. **Transisi halus** untuk perpindahan soal & modal; hormati `prefers-reduced-motion`.
7. **Aksesibel:** navigasi keyboard di CAT (← → untuk pindah soal, A–E untuk pilih opsi), kontras cukup, label jelas.
8. **Toast/notifikasi** untuk hasil aksi (tersimpan, gagal, premium aktif).

---

## 7. Alur Kerja Wajib (setiap fitur)

### 7.1 Sebelum coding
1. Branch fase: `git checkout -b fase-<n>-<nama>` dari `main` (jika belum ada).
2. Tulis rencana singkat di chat: file yang diubah, risiko keamanan/race condition, cara uji.

### 7.2 Definition of Done
- [ ] `npm run lint`, `npm run typecheck`, `npm run build` lolos
- [ ] Diuji manual sesuai checklist fase, **termasuk skenario race condition terkait (bagian 5)**
- [ ] Checklist keamanan (bagian 4) yang relevan dipenuhi
- [ ] 4 keadaan tampilan (bagian 6) ada
- [ ] Dokumentasi diperbarui (7.3)
- [ ] Commit & push (7.4)

### 7.3 Dokumentasi
| File | Kapan | Isi |
|---|---|---|
| `docs/PROGRESS.md` | Setiap fitur selesai | Centang fitur, tanggal, catatan singkat |
| `CHANGELOG.md` | Setiap fitur selesai | 1 baris di `[Unreleased]` (Added/Changed/Fixed/Security) |
| `docs/fitur/<nama>.md` | Fitur baru | Tujuan, alur, file, RPC/tabel, **risiko keamanan & race condition + penanganannya**, cara uji |
| `docs/KEPUTUSAN.md` | Ada keputusan teknis | Tanggal — keputusan — alasan |
| `README.md` | Setup/env/perintah berubah | Install, env, jalankan, deploy |

Gaya: singkat, poin-poin, mudah dipindai.

### 7.4 Git
- **Commit per fitur**, Conventional Commits: `feat(cat): antrean simpan jawaban serial`, `fix(webhook): ...`, `docs(progress): ...`, `security(headers): ...`
- Kode dan dokumentasinya di commit yang sama atau commit `docs` tepat setelahnya.
- `git push origin <branch>` setelah setiap commit fitur.
- **Akhir fase:** semua checklist tercentang → **minta persetujuan owner** → merge ke `main`, push, tag `fase-<n>`.
- **Dilarang:** `git push --force`, mengubah history `main`, commit file rahasia.

---

## 8. Struktur Folder
```
app/
  (public)/        landing, login, daftar, syarat, refund, kontak
  (peserta)/       dashboard, tryout/[sesiId], hasil/[sesiId], pembahasan/[sesiId], riwayat, menunggu-pembayaran
  admin/           soal, tryout, transaksi, user, pengaturan
components/cat/    komponen simulasi ujian
components/ui-ext/ komponen tambahan mengikuti token library UI owner
lib/supabase/      client.ts, server.ts, middleware.ts
lib/rpc.ts         wrapper bertipe semua RPC + terjemahan kode error
lib/answer-queue.ts antrean serial simpan jawaban
lib/env.ts         validasi env (Zod)
types/database.ts  hasil `supabase gen types`
supabase/          migrations/, functions/
docs/              PROGRESS.md, KEPUTUSAN.md, IDE.md, fitur/
```

---

## 9. Rencana Kerja (berurutan, satu fase per sesi)

### Fase 0 — Setup
- [ ] Next.js + library UI owner + Zod + `@supabase/ssr`
- [ ] `lib/env.ts`, security headers, `.env.example`
- [ ] Skema ke `supabase/migrations/`, generate types
- [ ] `README.md`, `CHANGELOG.md`, `docs/` (PROGRESS berisi checklist fase 0–6)
- [ ] `git init`, `.gitignore`, commit awal, push
- **Lolos jika:** build sukses, konek Supabase, header keamanan terpasang.

### Fase 1 — Auth & Layout
- [ ] Daftar/login email+password dan Google (rate limit + CAPTCHA aktif)
- [ ] Middleware: peserta wajib login, `/admin` wajib admin (cek server)
- [ ] Layout peserta + badge premium
- **Lolos jika:** user baru otomatis punya `profiles`; non-admin ditolak di `/admin` meski akses URL langsung.

### Fase 2 — Simulasi CAT
- [ ] Dashboard: list tryout, premium terkunci, skeleton & empty state
- [ ] Halaman CAT: timer dari server, grid nomor, navigasi keyboard, antrean jawaban serial + status simpan, deteksi tab ganda
- [ ] Selesai: tunggu antrean kosong → `selesaikan_tryout` (idempoten)
- [ ] Halaman hasil: skor vs ambang batas
- **Lolos jika:** klik cepat 20x tetap menyimpan jawaban terakhir; offline 10 detik lalu online tidak kehilangan jawaban; refresh melanjutkan; waktu habis menutup sesi; klik "Selesai" dobel tidak menghitung dobel.

### Fase 3 — Pembayaran Lynk
- [ ] Tombol beli (anti dobel klik) → modal "Bayar pakai email yang sama: {email}" → checkout Lynk
- [ ] Halaman menunggu: Realtime `profiles` + fallback polling → redirect saat aktif
- [ ] Setup webhook (langkah di bawah), sesuaikan field payload, validasi Zod

**Setup webhook Lynk (agent menyiapkan, owner mengisi dashboard):**
1. Agent deploy: `supabase functions deploy lynk-webhook --no-verify-jwt`
2. Owner: Lynk → Settings → Integrations → Webhook → isi `https://<project-ref>.supabase.co/functions/v1/lynk-webhook` → **Save URL**
3. Owner salin merchant key yang muncul → agent jalankan `supabase secrets set LYNK_MERCHANT_KEY=<key>` (**jangan** ditulis ke file/commit)
4. Owner klik **Test URL** → cek *Webhook History* di Lynk + log Edge Function. Catat nama event & struktur payload di `docs/fitur/webhook-lynk.md`
5. Agent set `supabase secrets set LYNK_EVENT_SUKSES=<nama event pembayaran sukses>` dan sesuaikan path field (refId, message_id, grandTotal, email)
6. Transaksi uji nyata: turunkan sementara `pengaturan.harga_paket` ke nominal uji (atau pakai voucher Lynk), bayar, pastikan status `diterapkan`, lalu **kembalikan harga**
- Respons webhook: 200 = diproses/diabaikan, 401 = signature salah, 500 = gagal (Lynk boleh kirim ulang)
- **Lolos jika:** transaksi tes mengaktifkan premium otomatis; webhook dikirim 2x tidak dobel; signature palsu ditolak 401; bayar dulu baru daftar tetap aktif.

### Fase 4 — Pembahasan & Tawaran
- [ ] Pembahasan (konten tersanitasi, watermark email, gambar via signed URL)
- [ ] Tawaran berbasis skor di halaman hasil (non-premium)
- [ ] Riwayat pengerjaan
- **Lolos jika:** non-premium tidak bisa melihat pembahasan walau menebak URL atau memanggil RPC langsung.

### Fase 5 — Admin
- [ ] CRUD soal + gambar; cek konflik `updated_at`
- [ ] Import CSV/Excel (validasi Zod, preview, laporan baris gagal)
- [ ] Susun tryout; transaksi (Realtime, terapkan manual `perlu_cek`); user; pengaturan
- **Lolos jika:** tryout 110 soal dari 1 CSV; dua admin edit soal sama → yang kedua diminta muat ulang.

### Fase 6 — Landing & Rilis
- [ ] Landing, Syarat & Ketentuan, Refund, Kontak, SEO dasar
- [ ] Audit akhir: `npm audit`, cek RLS dengan akun peserta (coba `select` soal → harus gagal), cek header keamanan
- [ ] Uji alur penuh; CHANGELOG → `v1.0.0`, tag `v1.0.0`

---

## 10. Referensi
**Format SKD:** 110 soal (TWK 30, TIU 35, TKP 45), 100 menit. Ambang batas dari tabel `pengaturan`, **jangan hardcode**.

**Template CSV soal:**
```
kategori,sub_topik,pertanyaan,opsi_a,nilai_a,opsi_b,nilai_b,opsi_c,nilai_c,opsi_d,nilai_d,opsi_e,nilai_e,pembahasan
```
Validasi: kategori ∈ {twk, tiu, tkp}; TWK/TIU tepat satu opsi = 5, lainnya 0; TKP semua 1–5.

**Environment:**
```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
NEXT_PUBLIC_LYNK_CHECKOUT_URL=
# Supabase secrets saja: LYNK_MERCHANT_KEY
```

## 11. Konvensi Kode
- TypeScript strict, tanpa `any`
- Server Components default; `"use client"` hanya untuk interaksi
- Semua RPC lewat `lib/rpc.ts`; kode error (`PERLU_PREMIUM`, `WAKTU_HABIS`, dll.) → pesan ramah
- Teks UI Bahasa Indonesia; penamaan kode konsisten per file

## 12. Aturan Agent
1. Satu fase per sesi. Jangan lompat fase.
2. Ragu atau ada keputusan di luar dokumen ini → **tanya dulu**.
3. Akhiri sesi dengan ringkasan: fitur selesai, commit, hal tertunda, risiko yang belum tertangani.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
