# Simulasi CAT

## Tujuan
Peserta bisa mengerjakan tryout SKD dengan timer dari server, jawaban tersimpan aman walau klik cepat/offline/refresh, deteksi tab ganda, lalu melihat hasil (skor vs ambang batas).

## Alur
1. `/dashboard` — `wajibLogin()` di server; daftar tryout aktif + sesi berjalan milik user. Tryout non-gratis terkunci bila belum premium (`sedangPremium`). Tombol **Mulai tryout** → server action `mulaiTryout` (Zod uuid) → `rpcMulaiTryout` → redirect `/tryout/{sesiId}`. Sesi masih berjalan → **Lanjutkan**; sesi kedaluwarsa → **Lihat hasil**.
2. `/tryout/[sesiId]` — validasi uuid, cek sesi via RLS. Jika sudah selesai → redirect `/hasil/{id}`. Jika `now >= batas_waktu` → `selesaikan_tryout` (idempoten) lalu redirect hasil. Data soal di-stream di dalam `<Suspense>` (`CatSkeleton`).
3. Timer — sisa waktu dihitung dari `batas_waktu` server (selisih jam server–klien), bukan dari browser. Saat 0: input dikunci, antrean ditunggu (maks 8 detik), lalu `selesaikan_tryout` idempoten → `/hasil/{id}`.
4. Antrean jawaban (`lib/answer-queue.ts`) — serial per sesi (satu request berjalan), penggabungan per `soalId` (klik beruntun → hanya jawaban terakhir), retry backoff 1–15 detik, dijeda saat offline dan dilanjutkan otomatis saat `online`, disimpan di `sessionStorage` (`antrean-jawaban:{sesiId}`). Status UI: tersimpan / menyimpan / menunggu / gagal / offline (`aria-live`). Refresh memulihkan jawaban + antrean tertunda.
5. Keyboard & aksesibilitas — `←`/`→` pindah soal, `A–E` pilih opsi, `R` tandai ragu; grid nomor di desktop, bottom sheet di mobile; `aria-pressed`, `role=timer`, hormati `prefers-reduced-motion`; posisi soal terakhir disimpan (`posisi-soal:{sesiId}`).
6. Deteksi tab ganda — `useDeteksiTabGanda`: heartbeat `BroadcastChannel` + Supabase Realtime presence per sesi; tampil peringatan "Ujian sedang dibuka di tab/perangkat lain".
7. `/hasil/[sesiId]` — jika sesi belum selesai: kedaluwarsa → finalisasi server; masih ada waktu → redirect `/tryout/{id}`. Ambil `pengaturan.ambang_batas` (Zod), tampilkan skor total, skor TWK/TIU/TKP vs ambang, dan status lulus. Pembahasan menyusul Fase 4.

## File
- `lib/validation/cat.ts` — schema Zod uuid, soal sesi, simpan jawaban, ambang batas, hasil tryout.
- `lib/rpc.ts` — wrapper RPC bertipe + pemetaan error ramah (`PERLU_PREMIUM`, `WAKTU_HABIS`, `SUDAH_SELESAI`, `JARINGAN`, dll.).
- `lib/answer-queue.ts` — antrean serial, coalesce, retry, offline, persistensi.
- `lib/actions/cat.ts` — server action `mulaiTryout`.
- `components/cat/{CatClient,CatSkeleton,GridNomor,useDeteksiTabGanda}`.
- `components/dashboard/{DaftarTryout,DaftarTryoutSkeleton,TombolMulaiTryout}`.
- `components/ui-ext/{Skeleton,Modal,Toast}`.
- `app/(peserta)/dashboard/{page,loading}.tsx`
- `app/(peserta)/tryout/[sesiId]/page.tsx` (+ `loading.tsx`)
- `app/(peserta)/hasil/[sesiId]/page.tsx` (+ `loading.tsx`)
- `app/(peserta)/{error,not-found}.tsx`

## Tabel / RPC
- Tabel dibaca: `tryout` (RLS hanya aktif), `sesi_tryout` (RLS milik sendiri), `pengaturan` (`ambang_batas`).
- RPC: `mulai_tryout`, `ambil_soal_sesi` (tanpa nilai/kunci jawaban), `simpan_jawaban`, `selesaikan_tryout`.
- Semua RPC lewat `lib/rpc.ts`; tidak ada `select` langsung ke `soal`/`opsi_soal`/`jawaban` dari peserta.

## Keamanan & race condition
| Risiko | Penanganan |
|---|---|
| Kunci jawaban/TKP nilai terbaca peserta | Hanya lewat RPC; `ambil_soal_sesi` tidak mengembalikan `nilai`; peserta tidak punya policy select `soal`/`opsi_soal`/`jawaban`. |
| Akses sesi milik orang lain | RLS `sesi sendiri` + cek `user_id = auth.uid()` di RPC; validasi uuid di server; sesi tak dikenal → `notFound()`. |
| Klik opsi cepat beruntun | Antrean serial; item per `soalId` digabung, hanya yang terakhir dikirim; server tetap otoritatif. |
| Koneksi putus saat menjawab | Optimistic UI + antrean di memori & `sessionStorage`; retry backoff; saat online dikirim ulang; status jelas ke pengguna. |
| Timer habis bersamaan klik Selesai | `selesaikan_tryout` idempoten (`_hitung_skor` hanya update `selesai_at is null`); kunci tombol + `selesaiRef`; tunggu antrean dulu. |
| Dobel klik Mulai / 2 tab | Unique index `sesi_aktif_unik`; `mulai_tryout` mengembalikan sesi berjalan; tombol `loading` + disabled; `rpcMulaiTryout` retry 3x pada `23505`. |
| Sesi dibuka di 2 tab | Deteksi tab ganda (BroadcastChannel + Realtime presence) → banner peringatan; jawaban tetap serial per tab. |
| Sesi kedaluwarsa dibuka lagi | Halaman tryout/hasil dan `mulai_tryout` memfinalisasi sesi lama di server; `simpan_jawaban` menolak setelah `batas_waktu + 30 detik`. |
| Jawaban setelah selesai | RPC menolak `SUDAH_SELESAI`; antrean mengosongkan diri dan mengarahkan ke hasil. |
| XSS lewat gambar | Gambar soal/opsi diunggah ke Storage privat `soal` dan tampil via signed URL berumur 6 jam yang dibuat server; URL `http(s)` hanya `http:`/`https:`; konten soal dirender sebagai teks (`whitespace-pre-wrap`), bukan HTML mentah. |

## Tata letak & navigasi nomor soal (2026-12-21)
- Tata letak mengikuti template `kelasxtra-frontend/src/pages/dashboard/ExamAttempt.jsx`: grid `1fr / 300px` (desktop), kartu judul + progress terjawab, kartu soal (padding 6–8), pilihan jawaban `border-2 rounded-xl px-5 py-4`, baris tombol Sebelumnya / Soal Selanjutnya.
- Sidebar kanan (sticky): kartu **Sisa Waktu** (kotak Jam/Menit/Detik, warna brand → warning ≤5 menit → danger ≤1 menit), kartu **Daftar Soal** dengan grid 5 kolom `max-h-[420px] overflow-y-auto` (pola `ProgressBar` kelasxtra-frontend), legenda 4 status (Soal aktif, Terjawab, Belum dijawab, Ditandai ragu-ragu), dan tombol **Akhiri Ujian**.
- Mobile: kontrol ringkas di kartu judul (timer, tombol Nomor soal, Selesai); tombol Nomor soal membuka bottom sheet berisi Daftar Soal yang bisa digulir; memilih nomor menutup sheet.
- Status antrean simpan jawaban tetap tampil di kartu judul; navigasi keyboard (← →, A–E, R) tidak berubah dan diabaikan saat sheet terbuka.

## Tampilan (4 keadaan)
- Loading: `loading.tsx` + Suspense skeleton untuk dashboard, CAT, dan hasil.
- Kosong: dashboard "Belum ada tryout"; tryout tanpa soal "Soal belum tersedia".
- Error: `app/(peserta)/error.tsx` dengan tombol **Coba lagi** (`reset`); error aksi via toast/pesan ramah.
- Sukses: daftar tryout, soal CAT, hasil skor.

## Cara uji
Otomatis (2026-12-20): `npm run lint`, `npm run typecheck`, `npm run build` lolos. Uji unit `lib/answer-queue.ts` via Node (6 skenario lolos): klik cepat 20x hanya menyimpan opsi terakhir; offline lalu online tidak kehilangan jawaban; muat ulang melanjutkan antrean; `WAKTU_HABIS` membersihkan antrean; gangguan jaringan dijadwalkan ulang lalu berhasil; `SUDAH_SELESAI` memanggil callback permanen.

Manual (perlu akun peserta + data tryout/soal):
1. Klik opsi cepat 20x → status akhir tersimpan, muat ulang halaman → opsi terakhir tetap terpilih.
2. Matikan jaringan 10 detik saat menjawab → status offline; nyalakan → status tersimpan; jawaban tidak hilang.
3. Refresh di tengah tryout → posisi soal & jawaban kembali, timer lanjut sesuai `batas_waktu`.
4. Biarkan timer habis (atau ubah `batas_waktu` sesi uji) → sesi tertutup, diarahkan ke hasil.
5. Klik **Selesai** dua kali cepat → hanya satu sesi selesai, skor tidak dobel.
6. Buka tryout di 2 tab → banner peringatan muncul.
7. Buka tryout premium sebagai non-premium → tombol terkunci; panggil `ambil_soal_sesi` sesi orang lain → ditolak.

## Tertunda / catatan
- Uji manual browser end-to-end Fase 2 belum dijalankan pada sesi ini karena butuh akun peserta dan data tryout/soal uji.
- Pembahasan, tawaran skor, dan riwayat menyusul Fase 4.
