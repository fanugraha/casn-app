-- Integrasi Paket Eceran (1 paket soal / 1 tryout premium + pembahasan).
-- Alur: peserta mencatat niat beli (tryout dipilih) -> bayar di Lynk ->
-- webhook memanggil proses_pembayaran -> akses_eceran aktif otomatis.

-- ---------- 1. Produk pada transaksi ----------
alter table transaksi add column if not exists jenis text not null default 'paket_lengkap';
alter table transaksi drop constraint if exists transaksi_jenis_check;
alter table transaksi
  add constraint transaksi_jenis_check
  check (jenis in ('paket_lengkap', 'eceran', 'tidak_diketahui'));
alter table transaksi add column if not exists tryout_id uuid references tryout(id) on delete set null;
create index if not exists transaksi_tryout_id_idx on transaksi(tryout_id);
create index if not exists transaksi_email_lower_idx on transaksi(lower(email));

-- ---------- 2. Hak akses eceran per tryout ----------
create table if not exists akses_eceran (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references profiles(id) on delete cascade,
  tryout_id       uuid not null references tryout(id) on delete cascade,
  transaksi_id    uuid references transaksi(id) on delete set null,
  berlaku_sampai  timestamptz not null,
  created_at      timestamptz not null default now(),
  unique (user_id, tryout_id)
);
create index if not exists akses_eceran_user_idx on akses_eceran(user_id);

alter table akses_eceran enable row level security;
create policy "akses eceran sendiri" on akses_eceran
  for select using (user_id = auth.uid());
create policy "admin" on akses_eceran
  for all using (is_admin()) with check (is_admin());

-- ---------- 3. Niat beli eceran (penentu tryout saat webhook masuk) ----------
create table if not exists pesanan_eceran (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references profiles(id) on delete cascade,
  tryout_id     uuid not null references tryout(id) on delete cascade,
  status        text not null default 'menunggu'
                check (status in ('menunggu', 'selesai', 'diganti')),
  transaksi_id  uuid references transaksi(id) on delete set null,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create unique index if not exists pesanan_eceran_menunggu_unik
  on pesanan_eceran(user_id) where status = 'menunggu';
create index if not exists pesanan_eceran_user_idx
  on pesanan_eceran(user_id, updated_at desc);

alter table pesanan_eceran enable row level security;
create policy "pesanan eceran sendiri" on pesanan_eceran
  for select using (user_id = auth.uid());
create policy "admin" on pesanan_eceran
  for all using (is_admin()) with check (is_admin());

-- ---------- 4. Realtime akses_eceran (halaman menunggu pembayaran) ----------
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1
         from pg_publication_tables
        where pubname = 'supabase_realtime'
          and schemaname = 'public'
          and tablename = 'akses_eceran'
     ) then
    alter publication supabase_realtime add table public.akses_eceran;
  end if;
end $$;

-- ---------- 5. Fungsi bantu akses ----------
create or replace function punya_akses_eceran(p_uid uuid, p_tryout_id uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from akses_eceran
     where user_id = p_uid
       and tryout_id = p_tryout_id
       and berlaku_sampai > now()
  );
$$;

revoke execute on function punya_akses_eceran(uuid, uuid) from public, anon, authenticated;

-- ---------- 6. Catat niat beli eceran (dipanggil peserta sebelum checkout) ----------
create or replace function catat_niat_eceran(p_tryout_id uuid) returns text
language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_gratis boolean;
begin
  if v_uid is null then raise exception 'HARUS_LOGIN'; end if;

  select gratis into v_gratis from tryout where id = p_tryout_id and aktif;
  if not found then raise exception 'TRYOUT_TIDAK_ADA'; end if;
  if v_gratis then raise exception 'TRYOUT_GRATIS'; end if;
  if is_premium(v_uid) then return 'sudah_premium'; end if;
  if punya_akses_eceran(v_uid, p_tryout_id) then return 'sudah_akses'; end if;

  -- Serialkan per user agar klik ganda tidak membuat dua niat aktif.
  perform 1 from profiles where id = v_uid for update;

  update pesanan_eceran
     set status = 'diganti', updated_at = now()
   where user_id = v_uid and status = 'menunggu' and tryout_id <> p_tryout_id;

  if exists (
    select 1 from pesanan_eceran
     where user_id = v_uid and status = 'menunggu' and tryout_id = p_tryout_id
  ) then
    update pesanan_eceran
       set updated_at = now()
     where user_id = v_uid and status = 'menunggu' and tryout_id = p_tryout_id;
  else
    update pesanan_eceran
       set status = 'diganti', updated_at = now()
     where user_id = v_uid and status = 'menunggu';
    insert into pesanan_eceran (user_id, tryout_id)
    values (v_uid, p_tryout_id);
  end if;

  return 'ok';
end $$;

revoke execute on function catat_niat_eceran(uuid) from public, anon;
grant execute on function catat_niat_eceran(uuid) to authenticated;

-- ---------- 7. Terapkan transaksi pending (paket lengkap & eceran) ----------
create or replace function terapkan_transaksi_pending(p_uid uuid) returns void
language plpgsql security definer set search_path = public as $$
declare
  v_email  text;
  v_sampai timestamptz;
  v_trx    transaksi%rowtype;
begin
  select email into v_email from profiles where id = p_uid;
  v_sampai := (select (nilai #>> '{}')::timestamptz
                 from pengaturan where kunci = 'premium_berlaku_sampai');

  for v_trx in
    select * from transaksi
     where email = v_email and status = 'pending_user'
     order by created_at
     for update
  loop
    if v_trx.jenis = 'paket_lengkap' then
      update profiles
         set premium_sampai = greatest(coalesce(premium_sampai, v_sampai), v_sampai)
       where id = p_uid;
    elsif v_trx.jenis = 'eceran' and v_trx.tryout_id is not null then
      insert into akses_eceran (user_id, tryout_id, transaksi_id, berlaku_sampai)
      values (p_uid, v_trx.tryout_id, v_trx.id, v_sampai)
      on conflict (user_id, tryout_id) do update
        set transaksi_id = excluded.transaksi_id,
            berlaku_sampai = greatest(akses_eceran.berlaku_sampai, excluded.berlaku_sampai);

      update pesanan_eceran
         set status = 'selesai', transaksi_id = v_trx.id, updated_at = now()
       where user_id = p_uid
         and tryout_id = v_trx.tryout_id
         and status = 'menunggu';
    else
      -- transaksi tanpa produk jelas tetap pending_user untuk ditangani admin
      continue;
    end if;

    update transaksi
       set status = 'diterapkan', user_id = p_uid, diterapkan_at = now()
     where id = v_trx.id;
  end loop;
end $$;

-- ---------- 8. Webhook: klasifikasi produk berdasarkan nominal ----------
create or replace function proses_pembayaran(
  p_ref_id text, p_message_id text, p_email text, p_jumlah numeric, p_payload jsonb
) returns text
language plpgsql security definer set search_path = public as $$
declare
  v_harga_paket  numeric := (select (nilai #>> '{}')::numeric
                               from pengaturan where kunci = 'harga_paket');
  v_harga_eceran numeric := coalesce(
                              (select (nilai #>> '{}')::numeric
                                 from pengaturan where kunci = 'harga_eceran'), 0);
  v_email   text := nullif(lower(trim(p_email)), '');
  v_jenis   text;
  v_status  text;
  v_uid     uuid;
  v_tryout  uuid;
begin
  if v_email is null or p_jumlah is null then
    v_jenis := 'tidak_diketahui';
    v_status := 'perlu_cek';
  elsif p_jumlah >= v_harga_paket then
    v_jenis := 'paket_lengkap';
    v_status := 'pending_user';
  elsif v_harga_eceran > 0 and p_jumlah >= v_harga_eceran then
    v_jenis := 'eceran';
    v_status := 'pending_user';
  else
    v_jenis := 'tidak_diketahui';
    v_status := 'perlu_cek';
  end if;

  if v_email is not null then
    select id into v_uid from profiles where email = v_email;
  end if;

  if v_jenis = 'eceran' then
    select p.tryout_id into v_tryout
      from pesanan_eceran p
     where p.user_id = v_uid and p.status = 'menunggu'
     order by p.updated_at desc
     limit 1;

    -- tanpa niat beli yang cocok, admin verifikasi manual
    if v_tryout is null then
      v_status := 'perlu_cek';
    end if;
  end if;

  insert into transaksi (ref_id, message_id, email, jumlah, status, jenis, tryout_id, payload)
  values (p_ref_id, p_message_id, v_email, p_jumlah, v_status, v_jenis, v_tryout, p_payload)
  on conflict (ref_id) do nothing;

  if not found then return 'duplikat'; end if;
  if v_status = 'perlu_cek' then return 'perlu_cek'; end if;

  if v_uid is null then return 'menunggu_daftar'; end if;

  perform terapkan_transaksi_pending(v_uid);
  return 'diterapkan';
end $$;

-- ---------- 9. Admin: terapkan transaksi manual sesuai produk ----------
create or replace function terapkan_transaksi_manual(p_ref_id text)
returns text
language plpgsql security definer set search_path = public as $$
declare
  v_trx transaksi%rowtype;
  v_harga_paket  numeric := (select (nilai #>> '{}')::numeric
                               from pengaturan where kunci = 'harga_paket');
  v_harga_eceran numeric := coalesce(
                              (select (nilai #>> '{}')::numeric
                                 from pengaturan where kunci = 'harga_eceran'), 0);
  v_sampai timestamptz := (select (nilai #>> '{}')::timestamptz
                             from pengaturan where kunci = 'premium_berlaku_sampai');
  v_uid    uuid;
  v_jenis  text;
  v_tryout uuid;
begin
  if not is_admin() then raise exception 'HARUS_ADMIN'; end if;

  select * into v_trx from transaksi where ref_id = p_ref_id for update;
  if not found then raise exception 'TRANSAKSI_TIDAK_ADA'; end if;
  if v_trx.status = 'diterapkan' then return 'duplikat'; end if;
  if v_trx.email is null or trim(v_trx.email) = '' then raise exception 'EMAIL_KOSONG'; end if;

  select id into v_uid from profiles where email = lower(trim(v_trx.email));

  v_jenis := v_trx.jenis;
  if v_jenis = 'tidak_diketahui' then
    if coalesce(v_trx.jumlah, 0) >= v_harga_paket then
      v_jenis := 'paket_lengkap';
    elsif v_harga_eceran > 0 and coalesce(v_trx.jumlah, 0) >= v_harga_eceran then
      v_jenis := 'eceran';
    else
      raise exception 'NOMINAL_TIDAK_CUKUP';
    end if;
  end if;

  if v_jenis = 'paket_lengkap' then
    if v_uid is not null then
      update profiles
         set premium_sampai = greatest(coalesce(premium_sampai, v_sampai), v_sampai)
       where id = v_uid;
    end if;
  elsif v_jenis = 'eceran' then
    if v_uid is null then raise exception 'USER_TIDAK_ADA'; end if;

    v_tryout := v_trx.tryout_id;
    if v_tryout is null then
      select p.tryout_id into v_tryout
        from pesanan_eceran p
       where p.user_id = v_uid and p.status = 'menunggu'
       order by p.updated_at desc
       limit 1;
    end if;
    if v_tryout is null then raise exception 'TRYOUT_TIDAK_DIKETAHUI'; end if;

    insert into akses_eceran (user_id, tryout_id, transaksi_id, berlaku_sampai)
    values (v_uid, v_tryout, v_trx.id, v_sampai)
    on conflict (user_id, tryout_id) do update
      set transaksi_id = excluded.transaksi_id,
          berlaku_sampai = greatest(akses_eceran.berlaku_sampai, excluded.berlaku_sampai);

    update pesanan_eceran
       set status = 'selesai', transaksi_id = v_trx.id, updated_at = now()
     where user_id = v_uid and tryout_id = v_tryout and status = 'menunggu';
  end if;

  update transaksi
     set status = 'diterapkan',
         user_id = v_uid,
         jenis = v_jenis,
         tryout_id = v_tryout,
         diterapkan_at = now()
   where id = v_trx.id;

  return 'diterapkan';
end $$;

-- ---------- 10. RPC peserta: akses eceran dihormati ----------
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

  if not v_tryout.gratis
     and not is_premium(v_uid)
     and not punya_akses_eceran(v_uid, p_tryout_id) then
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
     and (is_premium(auth.uid()) or punya_akses_eceran(auth.uid(), st.tryout_id))
   order by ts.nomor;
$$;
