-- =====================================================================
-- SKEMA DATABASE — Web Tryout SKD CPNS (Supabase)
-- Jalankan di: Supabase Dashboard → SQL Editor
-- Prinsip: kunci jawaban (opsi_soal.nilai) TIDAK PERNAH bisa dibaca
-- langsung oleh peserta. Semua aksi peserta lewat fungsi RPC.
-- =====================================================================

-- ---------- 1. TIPE ----------
create type kategori_soal as enum ('twk', 'tiu', 'tkp');


-- ---------- 2. TABEL ----------

-- Profil user (1:1 dengan auth.users)
create table profiles (
  id             uuid primary key references auth.users(id) on delete cascade,
  email          text not null unique,          -- selalu huruf kecil
  nama           text,
  role           text not null default 'peserta' check (role in ('peserta', 'admin')),
  premium_sampai timestamptz,                   -- null = belum premium
  created_at     timestamptz not null default now()
);

-- Pengaturan yang bisa diubah admin tanpa ubah kode
create table pengaturan (
  kunci      text primary key,
  nilai      jsonb not null,
  updated_at timestamptz not null default now()
);

insert into pengaturan (kunci, nilai) values
  -- CEK angka resmi CPNS 2026 di KepmenPANRB terbaru, lalu sesuaikan
  ('ambang_batas',           '{"twk": 65, "tiu": 80, "tkp": 166}'::jsonb),
  ('premium_berlaku_sampai', '"2027-05-31T23:59:59+07:00"'::jsonb),
  ('harga_paket',            '79000'::jsonb);

-- Bank soal
create table soal (
  id          uuid primary key default gen_random_uuid(),
  kategori    kategori_soal not null,
  sub_topik   text,                 -- mis. "deret angka", "silogisme"
  pertanyaan  text not null,
  gambar_url  text,                 -- dari Supabase Storage
  pembahasan  text,
  aktif       boolean not null default true,
  created_at  timestamptz not null default now()
);

-- Opsi jawaban A–E. Penilaian seragam lewat kolom nilai:
--   TWK/TIU: opsi benar = 5, lainnya = 0
--   TKP    : tiap opsi 1–5
create table opsi_soal (
  id          uuid primary key default gen_random_uuid(),
  soal_id     uuid not null references soal(id) on delete cascade,
  label       char(1) not null check (label in ('A','B','C','D','E')),
  teks        text not null,
  gambar_url  text,
  nilai       smallint not null default 0 check (nilai between 0 and 5),
  unique (soal_id, label)
);

-- Paket tryout
create table tryout (
  id            uuid primary key default gen_random_uuid(),
  judul         text not null,
  deskripsi     text,
  durasi_menit  int not null default 100,
  gratis        boolean not null default false,
  aktif         boolean not null default true,
  urutan        int not null default 0,
  created_at    timestamptz not null default now()
);

-- Isi soal per tryout
create table tryout_soal (
  tryout_id  uuid not null references tryout(id) on delete cascade,
  soal_id    uuid not null references soal(id) on delete restrict,
  nomor      int not null,
  primary key (tryout_id, soal_id),
  unique (tryout_id, nomor)
);

-- Satu kali pengerjaan tryout
create table sesi_tryout (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references profiles(id) on delete cascade,
  tryout_id    uuid not null references tryout(id),
  mulai_at     timestamptz not null default now(),
  batas_waktu  timestamptz not null,       -- dihitung server, bukan browser
  selesai_at   timestamptz,
  skor_twk     int,
  skor_tiu     int,
  skor_tkp     int,
  skor_total   int,
  lulus        boolean
);
create index on sesi_tryout (user_id);
-- maksimal 1 sesi berjalan per tryout per user
create unique index sesi_aktif_unik on sesi_tryout (user_id, tryout_id) where selesai_at is null;

-- Jawaban peserta (disimpan setiap klik)
create table jawaban (
  sesi_id     uuid not null references sesi_tryout(id) on delete cascade,
  soal_id     uuid not null references soal(id),
  opsi_id     uuid references opsi_soal(id),   -- null = dikosongkan
  ragu        boolean not null default false,
  updated_at  timestamptz not null default now(),
  primary key (sesi_id, soal_id)
);

-- Pembayaran dari webhook Lynk.id
create table transaksi (
  id             uuid primary key default gen_random_uuid(),
  ref_id         text not null unique,          -- mencegah proses dobel
  message_id     text,
  email          text,
  jumlah         numeric,
  user_id        uuid references profiles(id) on delete set null,
  status         text not null check (status in ('diterapkan', 'pending_user', 'perlu_cek')),
  payload        jsonb not null,                -- simpan mentah untuk audit
  created_at     timestamptz not null default now(),
  diterapkan_at  timestamptz
);
create index on transaksi (email) where status = 'pending_user';


-- ---------- 3. FUNGSI BANTU ----------

create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin');
$$;

create or replace function is_premium(p_uid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select premium_sampai > now() from profiles where id = p_uid), false);
$$;

-- Berikan premium ke user dari transaksi yang menunggu (dicocokkan via email)
create or replace function terapkan_transaksi_pending(p_uid uuid) returns void
language plpgsql security definer set search_path = public as $$
declare
  v_email  text;
  v_sampai timestamptz;
begin
  select email into v_email from profiles where id = p_uid;

  if exists (select 1 from transaksi where email = v_email and status = 'pending_user') then
    v_sampai := (select (nilai #>> '{}')::timestamptz from pengaturan where kunci = 'premium_berlaku_sampai');

    update profiles
       set premium_sampai = greatest(coalesce(premium_sampai, v_sampai), v_sampai)
     where id = p_uid;

    update transaksi
       set status = 'diterapkan', user_id = p_uid, diterapkan_at = now()
     where email = v_email and status = 'pending_user';
  end if;
end $$;

-- Otomatis buat profil saat user daftar + klaim pembayaran yang sudah masuk duluan
create or replace function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, email, nama)
  values (new.id, lower(new.email), new.raw_user_meta_data ->> 'full_name');

  perform terapkan_transaksi_pending(new.id);
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();


-- ---------- 4. WEBHOOK PEMBAYARAN (dipanggil Edge Function) ----------

create or replace function proses_pembayaran(
  p_ref_id text, p_message_id text, p_email text, p_jumlah numeric, p_payload jsonb
) returns text
language plpgsql security definer set search_path = public as $$
declare
  v_harga  numeric := (select (nilai #>> '{}')::numeric from pengaturan where kunci = 'harga_paket');
  v_email  text    := nullif(lower(trim(p_email)), '');
  v_status text;
  v_uid    uuid;
begin
  -- email kosong / nominal kurang → simpan, tapi admin cek manual
  v_status := case
    when v_email is null or p_jumlah is null or p_jumlah < v_harga then 'perlu_cek'
    else 'pending_user'
  end;

  insert into transaksi (ref_id, message_id, email, jumlah, status, payload)
  values (p_ref_id, p_message_id, v_email, p_jumlah, v_status, p_payload)
  on conflict (ref_id) do nothing;

  if not found then return 'duplikat'; end if;
  if v_status = 'perlu_cek' then return 'perlu_cek'; end if;

  select id into v_uid from profiles where email = v_email;
  if v_uid is null then return 'menunggu_daftar'; end if;   -- diklaim otomatis saat daftar

  perform terapkan_transaksi_pending(v_uid);
  return 'diterapkan';
end $$;


-- ---------- 5. RPC PESERTA ----------

-- Hitung skor & tutup sesi (internal)
create or replace function _hitung_skor(p_sesi_id uuid) returns void
language plpgsql security definer set search_path = public as $$
declare
  v_twk int; v_tiu int; v_tkp int;
  v_ab  jsonb := (select nilai from pengaturan where kunci = 'ambang_batas');
begin
  select
    coalesce(sum(o.nilai) filter (where s.kategori = 'twk'), 0),
    coalesce(sum(o.nilai) filter (where s.kategori = 'tiu'), 0),
    coalesce(sum(o.nilai) filter (where s.kategori = 'tkp'), 0)
  into v_twk, v_tiu, v_tkp
  from jawaban j
  join opsi_soal o on o.id = j.opsi_id
  join soal s      on s.id = j.soal_id
  where j.sesi_id = p_sesi_id;

  update sesi_tryout set
    selesai_at = now(),
    skor_twk   = v_twk,
    skor_tiu   = v_tiu,
    skor_tkp   = v_tkp,
    skor_total = v_twk + v_tiu + v_tkp,
    lulus      = v_twk >= (v_ab ->> 'twk')::int
             and v_tiu >= (v_ab ->> 'tiu')::int
             and v_tkp >= (v_ab ->> 'tkp')::int
  where id = p_sesi_id and selesai_at is null;
end $$;

-- Mulai / lanjutkan tryout → mengembalikan id sesi
create or replace function mulai_tryout(p_tryout_id uuid) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  v_uid    uuid := auth.uid();
  v_tryout tryout%rowtype;
  v_sesi   sesi_tryout%rowtype;
  v_id     uuid;
begin
  if v_uid is null then raise exception 'HARUS_LOGIN'; end if;

  select * into v_tryout from tryout where id = p_tryout_id and aktif;
  if not found then raise exception 'TRYOUT_TIDAK_ADA'; end if;

  if not v_tryout.gratis and not is_premium(v_uid) then
    raise exception 'PERLU_PREMIUM';
  end if;

  -- ada sesi berjalan? lanjutkan kalau waktu masih ada, tutup kalau sudah habis
  select * into v_sesi from sesi_tryout
   where user_id = v_uid and tryout_id = p_tryout_id and selesai_at is null;
  if found then
    if v_sesi.batas_waktu > now() then return v_sesi.id; end if;
    perform _hitung_skor(v_sesi.id);
  end if;

  insert into sesi_tryout (user_id, tryout_id, batas_waktu)
  values (v_uid, p_tryout_id, now() + make_interval(mins => v_tryout.durasi_menit))
  returning id into v_id;

  return v_id;
end $$;

-- Ambil soal untuk dikerjakan (TANPA nilai/kunci jawaban)
create or replace function ambil_soal_sesi(p_sesi_id uuid)
returns table (
  nomor int, soal_id uuid, kategori kategori_soal, pertanyaan text,
  gambar_url text, opsi jsonb, opsi_dipilih uuid, ragu boolean
)
language sql stable security definer set search_path = public as $$
  select ts.nomor, s.id, s.kategori, s.pertanyaan, s.gambar_url,
         (select jsonb_agg(jsonb_build_object(
                   'id', o.id, 'label', o.label, 'teks', o.teks, 'gambar_url', o.gambar_url
                 ) order by o.label)
            from opsi_soal o where o.soal_id = s.id),
         j.opsi_id,
         coalesce(j.ragu, false)
    from sesi_tryout st
    join tryout_soal ts on ts.tryout_id = st.tryout_id
    join soal s         on s.id = ts.soal_id
    left join jawaban j on j.sesi_id = st.id and j.soal_id = s.id
   where st.id = p_sesi_id and st.user_id = auth.uid()
   order by ts.nomor;
$$;

-- Simpan jawaban (dipanggil setiap klik)
create or replace function simpan_jawaban(
  p_sesi_id uuid, p_soal_id uuid, p_opsi_id uuid, p_ragu boolean default false
) returns void
language plpgsql security definer set search_path = public as $$
declare
  v_sesi sesi_tryout%rowtype;
begin
  select * into v_sesi from sesi_tryout where id = p_sesi_id and user_id = auth.uid();
  if not found then raise exception 'SESI_TIDAK_ADA'; end if;
  if v_sesi.selesai_at is not null then raise exception 'SUDAH_SELESAI'; end if;
  if now() > v_sesi.batas_waktu + interval '30 seconds' then raise exception 'WAKTU_HABIS'; end if;

  if not exists (select 1 from tryout_soal where tryout_id = v_sesi.tryout_id and soal_id = p_soal_id) then
    raise exception 'SOAL_TIDAK_VALID';
  end if;
  if p_opsi_id is not null
     and not exists (select 1 from opsi_soal where id = p_opsi_id and soal_id = p_soal_id) then
    raise exception 'OPSI_TIDAK_VALID';
  end if;

  insert into jawaban (sesi_id, soal_id, opsi_id, ragu, updated_at)
  values (p_sesi_id, p_soal_id, p_opsi_id, coalesce(p_ragu, false), now())
  on conflict (sesi_id, soal_id)
  do update set opsi_id = excluded.opsi_id, ragu = excluded.ragu, updated_at = now();
end $$;

-- Selesaikan tryout → kembalikan skor
create or replace function selesaikan_tryout(p_sesi_id uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from sesi_tryout where id = p_sesi_id and user_id = auth.uid()) then
    raise exception 'SESI_TIDAK_ADA';
  end if;

  perform _hitung_skor(p_sesi_id);

  return (
    select jsonb_build_object(
      'skor_twk', skor_twk, 'skor_tiu', skor_tiu, 'skor_tkp', skor_tkp,
      'skor_total', skor_total, 'lulus', lulus,
      'ambang_batas', (select nilai from pengaturan where kunci = 'ambang_batas')
    )
    from sesi_tryout where id = p_sesi_id
  );
end $$;

-- Pembahasan: hanya untuk sesi yang sudah selesai & user premium
create or replace function lihat_pembahasan(p_sesi_id uuid)
returns table (
  nomor int, kategori kategori_soal, pertanyaan text, gambar_url text,
  opsi jsonb, opsi_dipilih uuid, pembahasan text
)
language sql stable security definer set search_path = public as $$
  select ts.nomor, s.kategori, s.pertanyaan, s.gambar_url,
         (select jsonb_agg(jsonb_build_object(
                   'id', o.id, 'label', o.label, 'teks', o.teks,
                   'gambar_url', o.gambar_url, 'nilai', o.nilai
                 ) order by o.label)
            from opsi_soal o where o.soal_id = s.id),
         j.opsi_id,
         s.pembahasan
    from sesi_tryout st
    join tryout_soal ts on ts.tryout_id = st.tryout_id
    join soal s         on s.id = ts.soal_id
    left join jawaban j on j.sesi_id = st.id and j.soal_id = s.id
   where st.id = p_sesi_id
     and st.user_id = auth.uid()
     and st.selesai_at is not null
     and is_premium(auth.uid())
   order by ts.nomor;
$$;


-- ---------- 6. ROW LEVEL SECURITY ----------
alter table profiles     enable row level security;
alter table pengaturan   enable row level security;
alter table soal         enable row level security;
alter table opsi_soal    enable row level security;
alter table tryout       enable row level security;
alter table tryout_soal  enable row level security;
alter table sesi_tryout  enable row level security;
alter table jawaban      enable row level security;
alter table transaksi    enable row level security;

-- Peserta: baca profil sendiri saja (tidak bisa ubah premium_sampai)
create policy "profil sendiri" on profiles for select using (id = auth.uid());

-- Semua orang boleh lihat daftar tryout aktif & pengaturan (ambang batas, harga)
create policy "tryout aktif publik" on tryout for select using (aktif);
create policy "pengaturan publik"  on pengaturan for select using (true);

-- Peserta: lihat riwayat sesi sendiri
create policy "sesi sendiri" on sesi_tryout for select using (user_id = auth.uid());

-- soal, opsi_soal, tryout_soal, jawaban, transaksi: TIDAK ada akses langsung peserta

-- Admin: akses penuh ke semua tabel
create policy "admin" on profiles    for all using (is_admin()) with check (is_admin());
create policy "admin" on pengaturan  for all using (is_admin()) with check (is_admin());
create policy "admin" on soal        for all using (is_admin()) with check (is_admin());
create policy "admin" on opsi_soal   for all using (is_admin()) with check (is_admin());
create policy "admin" on tryout      for all using (is_admin()) with check (is_admin());
create policy "admin" on tryout_soal for all using (is_admin()) with check (is_admin());
create policy "admin" on sesi_tryout for all using (is_admin()) with check (is_admin());
create policy "admin" on jawaban     for all using (is_admin()) with check (is_admin());
create policy "admin" on transaksi   for all using (is_admin()) with check (is_admin());


-- ---------- 7. HAK EKSEKUSI FUNGSI ----------
-- Fungsi internal: tidak bisa dipanggil dari browser
revoke execute on function
  _hitung_skor(uuid),
  terapkan_transaksi_pending(uuid),
  proses_pembayaran(text, text, text, numeric, jsonb),
  is_premium(uuid),
  handle_new_user()
from public, anon, authenticated;

grant execute on function proses_pembayaran(text, text, text, numeric, jsonb) to service_role;

-- Fungsi peserta: hanya user yang sudah login
revoke execute on function
  mulai_tryout(uuid),
  ambil_soal_sesi(uuid),
  simpan_jawaban(uuid, uuid, uuid, boolean),
  selesaikan_tryout(uuid),
  lihat_pembahasan(uuid)
from public, anon;

grant execute on function
  mulai_tryout(uuid),
  ambil_soal_sesi(uuid),
  simpan_jawaban(uuid, uuid, uuid, boolean),
  selesaikan_tryout(uuid),
  lihat_pembahasan(uuid)
to authenticated;


-- ---------- 8. SETELAH DAFTAR AKUN SENDIRI, JADIKAN ADMIN ----------
-- update profiles set role = 'admin' where email = 'emailkamu@gmail.com';
