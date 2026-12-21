-- Integrasi Fase 5: metadata manajemen soal, aturan unik antar paket,
-- realtime transaksi, harga paket 1 tryout, dan RPC terapkan manual admin.

-- ---------- Metadata soal ----------
alter table soal add column if not exists kode text;
alter table soal add column if not exists level text not null default 'sedang'
  check (level in ('mudah', 'sedang', 'sulit'));
alter table soal add column if not exists status text not null default 'draf'
  check (status in ('draf', 'review', 'siap', 'arsip'));
alter table soal add column if not exists sumber text;
alter table soal add column if not exists updated_at timestamptz not null default now();

with bernomor as (
  select id, kategori,
         row_number() over (partition by kategori order by created_at, id) as rn
    from soal
   where kode is null
)
update soal s
   set kode = upper(b.kategori::text) || '-' || lpad(b.rn::text, 4, '0')
  from bernomor b
 where s.id = b.id;

update soal
   set status = case when aktif then 'siap' else 'draf' end
 where status = 'draf';

alter table soal alter column kode set not null;
create unique index if not exists soal_kode_unik on soal(kode);

alter table tryout add column if not exists updated_at timestamptz not null default now();

-- 1 soal hanya boleh dipakai di 1 paket/tryout
create unique index if not exists tryout_soal_soal_unik on tryout_soal(soal_id);

-- ---------- Harga Paket 1 Tryout ----------
insert into pengaturan (kunci, nilai)
values ('harga_eceran', '5000'::jsonb)
on conflict (kunci) do nothing;

-- ---------- Realtime transaksi ----------
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1
         from pg_publication_tables
        where pubname = 'supabase_realtime'
          and schemaname = 'public'
          and tablename = 'transaksi'
     ) then
    alter publication supabase_realtime add table public.transaksi;
  end if;
end $$;

-- ---------- Storage: baca gambar via signed URL ----------
do $$
begin
  if not exists (
    select 1 from pg_policies
     where schemaname = 'storage'
       and tablename = 'objects'
       and policyname = 'Baca gambar soal via signed URL'
  ) then
    create policy "Baca gambar soal via signed URL"
      on storage.objects
      for select
      to authenticated
      using (bucket_id = 'soal');
  end if;
end $$;

-- ---------- Admin: terapkan transaksi perlu_cek secara manual ----------
create or replace function terapkan_transaksi_manual(p_ref_id text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_trx   transaksi%rowtype;
  v_sampai timestamptz;
  v_uid   uuid;
begin
  if not is_admin() then
    raise exception 'HARUS_ADMIN';
  end if;

  select * into v_trx from transaksi where ref_id = p_ref_id for update;
  if not found then
    raise exception 'TRANSAKSI_TIDAK_ADA';
  end if;
  if v_trx.status = 'diterapkan' then
    return 'duplikat';
  end if;
  if v_trx.email is null or trim(v_trx.email) = '' then
    raise exception 'EMAIL_KOSONG';
  end if;

  v_sampai := (select (nilai #>> '{}')::timestamptz
                 from pengaturan where kunci = 'premium_berlaku_sampai');

  select id into v_uid from profiles where email = lower(trim(v_trx.email));

  if v_uid is not null then
    update profiles
       set premium_sampai = greatest(coalesce(premium_sampai, v_sampai), v_sampai)
     where id = v_uid;
  end if;

  update transaksi
     set status = 'diterapkan',
         user_id = v_uid,
         diterapkan_at = now()
   where id = v_trx.id;

  return 'diterapkan';
end $$;

revoke execute on function terapkan_transaksi_manual(text) from public, anon;
grant execute on function terapkan_transaksi_manual(text) to authenticated;
