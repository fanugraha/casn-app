-- Halaman peserta: riwayat/status transaksi dan profil.

-- Peserta boleh membaca transaksi miliknya sendiri (berdasarkan user_id atau email akun).
do $$
begin
  if not exists (
    select 1 from pg_policies
     where schemaname = 'public'
       and tablename = 'transaksi'
       and policyname = 'transaksi sendiri'
  ) then
    create policy "transaksi sendiri"
      on public.transaksi
      for select
      to authenticated
      using (
        user_id = auth.uid()
        or email = (select p.email from public.profiles p where p.id = auth.uid())
      );
  end if;
end $$;

-- Peserta hanya boleh mengubah nama sendiri (role & premium tetap admin/webhook).
create or replace function ubah_nama_sendiri(p_nama text)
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
  if v_nama is null or char_length(v_nama) < 2 or char_length(v_nama) > 80 then
    raise exception 'NAMA_TIDAK_VALID';
  end if;

  update profiles set nama = v_nama where id = v_uid;
  return v_nama;
end $$;

revoke execute on function ubah_nama_sendiri(text) from public, anon;
grant execute on function ubah_nama_sendiri(text) to authenticated;
