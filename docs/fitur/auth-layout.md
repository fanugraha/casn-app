# Auth & Layout

## Tujuan
Daftar/masuk (email+password & Google), sesi aman via cookie `@supabase/ssr`, guard server: peserta wajib login, `/admin` wajib admin, layout peserta dengan badge premium.

## Alur
1. `/daftar` → server action `daftar` (Zod) → `supabase.auth.signUp` (`options.data.full_name`, `emailRedirectTo=/auth/callback`) → jika sesi belum aktif, tampil "Cek kotak masuk email".
2. `/login` → `masuk` (Zod) → `signInWithPassword` → redirect ke `next` (aman, internal) atau `/dashboard`.
3. `Masuk dengan Google` → `masukGoogle` → `signInWithOAuth` → balik ke `/auth/callback` → tukar `code`/`token_hash` jadi sesi → redirect.
4. `/auth/callback` — route handler: `exchangeCodeForSession` atau `verifyOtp`.
5. Setiap request: `proxy.ts` → `updateSession` me-refresh cookie sesi, cek `getUser()`, guard route, cek role admin untuk `/admin`.
6. Layout peserta `wajibLogin()` — server check; layout admin `wajibAdmin()` — cek role di server (jaring pengaman ganda, tidak hanya proxy).
7. `keluar` — `signOut` → `/login`.

## File
- `proxy.ts` — guard route + refresh sesi (nama baru `middleware.ts` di Next.js 16).
- `lib/supabase/{client,server,middleware}.ts`
- `lib/auth.ts` — `ambilProfil`, `wajibLogin`, `wajibAdmin`, `sedangPremium`.
- `lib/actions/auth.ts`, `lib/validation/auth.ts`, `lib/next-path.ts`.
- `app/auth/callback/route.ts`
- `app/(public)/{layout,login,daftar}`, `components/auth/{MasukForm,DaftarForm}`.
- `app/(peserta)/{layout,dashboard}`, `app/admin/{layout,page}`.
- `components/ui-ext/{Input,Button,Card,Badge}.tsx`.

## Tabel / RPC
- `profiles` (select profil sendiri via RLS; trigger `handle_new_user` membuat baris otomatis dari metadata `full_name`).
- `auth.users` dikelola Supabase Auth.

## Keamanan & race condition
- Semua input form divalidasi Zod di server (`lib/validation/auth.ts`); email dinormalisasi lowercase.
- `next` redirect diverifikasi `safeNextPath` (hanya path internal, bukan `//evil.com`).
- Guard `/admin` di proxy dan layout; non-admin diarahkan ke `/dashboard` meski akses URL langsung.
- Status premium dibaca dari `profiles.premium_sampai` di server (`sedangPremium`); `new Date()` hanya dipakai setelah `connection()` agar tidak di-prerender.
- Pesan error ke user ramah; detail teknis tidak pernah dikirim (dipetakan di `pesanError`).
- Tombol submit disabled + indikator loading saat proses (`useActionState` pending).
- `.env.local` tidak di-commit; anon key hanya yang publishable.

## Tampilan (4 keadaan)
- Loading: tombol submit `loading` (spinner), halaman auth ringan tanpa data async.
- Kosong/error/sukses: pesan error (`role=alert`), pesan sukses verifikasi email (`role=status`), link lupa/daftar.
- Skeleton/Suspense untuk dashboard/admin menyusul saat data tryout tersedia (Fase 2/5).

## Cara uji (sudah diuji 2026-12-20)
- Anon buka `/dashboard` atau `/admin` → 307 ke `/login?next=...`.
- Daftar via admin API/signup → trigger membuat `profiles` (nama & role `peserta`).
- Login peserta → masuk `/dashboard`, badge "Gratis".
- Peserta buka `/admin` → diarahkan ke `/dashboard`.
- Login admin (role `admin`) → `/admin` 200.
- Keluar → kembali ke `/login`.
- Email `example.com` ditolak Supabase → pesan ramah "Email tidak valid…".

## Tertunda / catatan owner (Fase 1)
- **CAPTCHA**: ditunda atas keputusan owner. Jangan aktifkan CAPTCHA di dashboard Supabase sebelum kode widget (Turnstile/hCaptcha + `captchaToken`) ditambahkan, karena signup/login akan ditolak.
- **Google login**: kode siap; owner perlu mengisi Client ID/Secret di Supabase (langkah di `README.md`).
- **Rate limit**: aktif bawaan Supabase Auth; default email 2/jam (butuh SMTP kustom untuk produksi).
- Uji daftar via UI sempat kena rate limit email bawaan Supabase; verifikasi email end-to-end menunggu SMTP/kuota.
