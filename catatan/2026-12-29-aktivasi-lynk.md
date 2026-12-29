# 2026-12-29 — Aktivasi Pembelian Lynk (Pintu 2)

## Konteks
Pembeli langsung dari Lynk.id bingung harus login/daftar dengan password apa. Owner menyetujui rancangan dua pintu masuk: web (lama) + pintu khusus Lynk (`/aktivasi`) dengan magic link email/Google dan klaim eceran mandiri.

## Keputusan / perubahan
- `/aktivasi`: anonim memasukkan email pembayaran → `signInWithOtp` (magic link, `shouldCreateUser: true`) dikirim lewat Supabase Auth dengan redirect `/auth/callback?next=/aktivasi`; tombol Google memakai `masukGoogle` dengan `next=/aktivasi`. Setelah login, halaman menampilkan status Paket Lengkap aktif / daftar eceran aktif / transaksi eceran pending + pilihan tryout / state belum ada akses.
- Migration `0010`: `proses_pembayaran` menyimpan eceran tanpa niat website sebagai `pending_user` tanpa tryout (respons `menunggu_pilih_tryout` atau `menunggu_daftar`), bukan `perlu_cek`; RPC `klaim_eceran_pending` mengikat satu transaksi eceran ke satu tryout non-gratis milik akun dengan email sama (FOR UPDATE, idempoten, cek sesi tunggal).
- Tautan Pintu 2 ditambahkan di `/sudah-bayar`, banner `InfoLynk`, catatan landing, dan footer; teks bantuan eceran langsung diperbarui.
- Magic link & Google memakai mekanisme Supabase Auth yang ada; callback sudah memanggil `klaimSesiTunggal`.

## Alasan
- Verifikasi kepemilikan email lebih aman daripada sekadar email + Ref ID; user tidak perlu password.
- Eceran langsung Lynk sebelumnya berakhir `perlu_cek` karena tidak tahu tryout; dengan pilihan saat aktivasi, pembelian langsung jadi self-service sambil tetap menjaga aturan satu transaksi = satu tryout.

## Verifikasi / langkah berikutnya
- SQL rollback, build, dan browser E2E lokal lolos (lihat `docs/fitur/aktivasi-lynk.md`); data uji dibersihkan.
- Belum: klik tautan magic link nyata dari inbox email & login Google end-to-end production; siapkan SMTP kustom (batas email bawaan kecil); atur redirect produk Lynk ke `/aktivasi`; uji transaksi uang nyata.
