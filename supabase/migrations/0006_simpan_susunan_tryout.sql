-- Simpan susunan tryout secara atomik oleh admin.
create or replace function admin_simpan_susunan_tryout(
  p_tryout_id uuid,
  p_soal_ids uuid[],
  p_aktif boolean,
  p_updated_at timestamptz
) returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_tryout tryout%rowtype;
  v_ids uuid[] := coalesce(p_soal_ids, '{}'::uuid[]);
  v_total int := 0;
  v_unik int := 0;
  v_siap int := 0;
  v_dipakai int := 0;
  v_twk int := 0;
  v_tiu int := 0;
  v_tkp int := 0;
begin
  if not is_admin() then
    raise exception 'HARUS_ADMIN';
  end if;

  select * into v_tryout from tryout where id = p_tryout_id for update;
  if not found then
    raise exception 'TRYOUT_TIDAK_ADA';
  end if;

  if v_tryout.updated_at <> p_updated_at then
    raise exception 'KONFLIK_DATA';
  end if;

  select cardinality(v_ids) into v_total;
  select count(distinct x) into v_unik from unnest(v_ids) as x;
  if v_unik <> v_total then
    raise exception 'SOAL_DUPLIKAT';
  end if;

  if v_total > 0 then
    select count(*) into v_siap
      from soal
     where id = any(v_ids) and status = 'siap';
    if v_siap <> v_total then
      raise exception 'SOAL_TIDAK_SIAP';
    end if;

    select count(*) into v_dipakai
      from tryout_soal
     where soal_id = any(v_ids)
       and tryout_id <> p_tryout_id;
    if v_dipakai > 0 then
      raise exception 'SOAL_DIPAKAI_PAKET_LAIN';
    end if;

    select
      count(*) filter (where kategori = 'twk'),
      count(*) filter (where kategori = 'tiu'),
      count(*) filter (where kategori = 'tkp')
      into v_twk, v_tiu, v_tkp
      from soal
     where id = any(v_ids);
  end if;

  if v_twk > 30 or v_tiu > 35 or v_tkp > 45 then
    raise exception 'KOMPOSISI_MELEBIHI_TARGET';
  end if;

  if coalesce(p_aktif, false) and (
    v_total <> 110 or v_twk <> 30 or v_tiu <> 35 or v_tkp <> 45
  ) then
    raise exception 'KOMPOSISI_BELUM_LENGKAP';
  end if;

  delete from tryout_soal where tryout_id = p_tryout_id;

  if v_total > 0 then
    insert into tryout_soal (tryout_id, soal_id, nomor)
    select p_tryout_id, x, ord
      from unnest(v_ids) with ordinality as t(x, ord);
  end if;

  update tryout
     set aktif = coalesce(p_aktif, false),
         updated_at = now()
   where id = p_tryout_id;

  return 'ok';
end $$;

revoke execute on function admin_simpan_susunan_tryout(uuid, uuid[], boolean, timestamptz)
  from public, anon;
grant execute on function admin_simpan_susunan_tryout(uuid, uuid[], boolean, timestamptz)
  to authenticated;
