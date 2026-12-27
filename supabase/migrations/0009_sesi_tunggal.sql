-- Guard 1 akun 1 login: satu sesi aktif per akun.
-- Login terbaru mengklaim sesi; sesi lama ditolak oleh server/proxy dan RPC penting.

create table if not exists public.sesi_aktif (
  user_id    uuid primary key references public.profiles(id) on delete cascade,
  session_id uuid not null,
  updated_at timestamptz not null default now()
);

alter table public.sesi_aktif enable row level security;
revoke all on table public.sesi_aktif from public, anon, authenticated;

-- Dipanggil tepat setelah login berhasil (password, daftar, Google, verifikasi email,
-- atau verifikasi password lama). Menimpa sesi aktif sebelumnya.
create or replace function public.klaim_sesi_aktif()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_sid text := nullif(auth.jwt() ->> 'session_id', '');
  v_sid_uuid uuid;
begin
  if v_uid is null or v_sid is null then
    raise exception 'HARUS_LOGIN';
  end if;
  begin
    v_sid_uuid := v_sid::uuid;
  exception when invalid_text_representation then
    raise exception 'HARUS_LOGIN';
  end;

  insert into public.sesi_aktif (user_id, session_id, updated_at)
  values (v_uid, v_sid_uuid, now())
  on conflict (user_id) do update
    set session_id = excluded.session_id,
        updated_at = now();
end $$;

-- Cek sesi saat ini. Bila akun belum punya baris (sesi lama sebelum migrasi),
-- klaim otomatis hanya jika belum ada sesi lain yang lebih dulu mengklaim.
create or replace function public.cek_sesi_aktif()
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_sid text := nullif(auth.jwt() ->> 'session_id', '');
  v_sid_uuid uuid;
  v_aktif uuid;
begin
  if v_uid is null or v_sid is null then
    return false;
  end if;
  begin
    v_sid_uuid := v_sid::uuid;
  exception when invalid_text_representation then
    return false;
  end;

  if not exists (select 1 from public.sesi_aktif where user_id = v_uid) then
    insert into public.sesi_aktif (user_id, session_id, updated_at)
    values (v_uid, v_sid_uuid, now())
    on conflict (user_id) do nothing;
  end if;

  select session_id into v_aktif
    from public.sesi_aktif
   where user_id = v_uid;

  return v_aktif = v_sid_uuid;
end $$;

revoke execute on function public.klaim_sesi_aktif() from public, anon;
revoke execute on function public.cek_sesi_aktif() from public, anon;
grant execute on function public.klaim_sesi_aktif() to authenticated;
grant execute on function public.cek_sesi_aktif() to authenticated;

-- ---------- RPC peserta: tolak sesi yang sudah digantikan ----------

create or replace function public.mulai_tryout(p_tryout_id uuid) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  v_uid    uuid := auth.uid();
  v_tryout tryout%rowtype;
  v_sesi   sesi_tryout%rowtype;
  v_id     uuid;
begin
  if v_uid is null then raise exception 'HARUS_LOGIN'; end if;
  if not public.cek_sesi_aktif() then raise exception 'SESI_BERGANTI'; end if;

  select * into v_tryout from tryout where id = p_tryout_id and aktif;
  if not found then raise exception 'TRYOUT_TIDAK_ADA'; end if;

  if not v_tryout.gratis
     and not is_premium(v_uid)
     and not punya_akses_eceran(v_uid, p_tryout_id) then
    raise exception 'PERLU_PREMIUM';
  end if;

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

create or replace function public.ambil_soal_sesi(p_sesi_id uuid)
returns table (
  nomor int, soal_id uuid, kategori kategori_soal, pertanyaan text,
  gambar_url text, opsi jsonb, opsi_dipilih uuid, ragu boolean
)
language sql security definer set search_path = public as $$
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
   where st.id = p_sesi_id
     and st.user_id = auth.uid()
     and (select public.cek_sesi_aktif())
   order by ts.nomor;
$$;

create or replace function public.simpan_jawaban(
  p_sesi_id uuid, p_soal_id uuid, p_opsi_id uuid, p_ragu boolean default false
) returns void
language plpgsql security definer set search_path = public as $$
declare
  v_sesi sesi_tryout%rowtype;
begin
  if not public.cek_sesi_aktif() then raise exception 'SESI_BERGANTI'; end if;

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

create or replace function public.selesaikan_tryout(p_sesi_id uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not public.cek_sesi_aktif() then raise exception 'SESI_BERGANTI'; end if;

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

create or replace function public.lihat_pembahasan(p_sesi_id uuid)
returns table (
  nomor int, kategori kategori_soal, pertanyaan text, gambar_url text,
  opsi jsonb, opsi_dipilih uuid, pembahasan text
)
language sql security definer set search_path = public as $$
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
     and (select public.cek_sesi_aktif())
     and (is_premium(auth.uid()) or punya_akses_eceran(auth.uid(), st.tryout_id))
   order by ts.nomor;
$$;

create or replace function public.catat_niat_eceran(p_tryout_id uuid) returns text
language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_gratis boolean;
begin
  if v_uid is null then raise exception 'HARUS_LOGIN'; end if;
  if not public.cek_sesi_aktif() then raise exception 'SESI_BERGANTI'; end if;

  select gratis into v_gratis from tryout where id = p_tryout_id and aktif;
  if not found then raise exception 'TRYOUT_TIDAK_ADA'; end if;
  if v_gratis then raise exception 'TRYOUT_GRATIS'; end if;
  if is_premium(v_uid) then return 'sudah_premium'; end if;
  if punya_akses_eceran(v_uid, p_tryout_id) then return 'sudah_akses'; end if;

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

create or replace function public.ubah_nama_sendiri(p_nama text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_nama text := nullif(btrim(p_nama), '');
begin
  if v_uid is null then
    raise exception 'HARUS_LOGIN';
  end if;
  if not public.cek_sesi_aktif() then raise exception 'SESI_BERGANTI'; end if;
  if v_nama is null or char_length(v_nama) < 2 or char_length(v_nama) > 80 then
    raise exception 'NAMA_TIDAK_VALID';
  end if;

  update profiles set nama = v_nama where id = v_uid;
  return v_nama;
end $$;

revoke execute on function public.mulai_tryout(uuid) from public, anon;
revoke execute on function public.ambil_soal_sesi(uuid) from public, anon;
revoke execute on function public.simpan_jawaban(uuid, uuid, uuid, boolean) from public, anon;
revoke execute on function public.selesaikan_tryout(uuid) from public, anon;
revoke execute on function public.lihat_pembahasan(uuid) from public, anon;
revoke execute on function public.catat_niat_eceran(uuid) from public, anon;
revoke execute on function public.ubah_nama_sendiri(text) from public, anon;

grant execute on function public.mulai_tryout(uuid) to authenticated;
grant execute on function public.ambil_soal_sesi(uuid) to authenticated;
grant execute on function public.simpan_jawaban(uuid, uuid, uuid, boolean) to authenticated;
grant execute on function public.selesaikan_tryout(uuid) to authenticated;
grant execute on function public.lihat_pembahasan(uuid) to authenticated;
grant execute on function public.catat_niat_eceran(uuid) to authenticated;
grant execute on function public.ubah_nama_sendiri(text) to authenticated;
