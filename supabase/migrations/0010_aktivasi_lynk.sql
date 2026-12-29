-- Aktivasi pembelian Lynk.id (Pintu 2):
-- 1) Eceran yang dibayar langsung di Lynk.id tidak langsung perlu_cek; disimpan
--    pending_user tanpa tryout agar pembeli bisa memilih tryout saat aktivasi.
-- 2) RPC klaim_eceran_pending untuk mengikat 1 transaksi eceran ke 1 tryout
--    milik akun yang emailnya sama dengan email pembayaran.

create or replace function public.proses_pembayaran(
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
  end if;

  insert into transaksi (ref_id, message_id, email, jumlah, status, jenis, tryout_id, payload)
  values (p_ref_id, p_message_id, v_email, p_jumlah, v_status, v_jenis, v_tryout, p_payload)
  on conflict (ref_id) do nothing;

  if not found then return 'duplikat'; end if;
  if v_status = 'perlu_cek' then return 'perlu_cek'; end if;

  -- Eceran tanpa niat beli website: biarkan pembeli memilih tryout saat aktivasi.
  if v_jenis = 'eceran' and v_tryout is null then
    if v_uid is null then return 'menunggu_daftar'; end if;
    return 'menunggu_pilih_tryout';
  end if;

  if v_uid is null then return 'menunggu_daftar'; end if;

  perform terapkan_transaksi_pending(v_uid);
  return 'diterapkan';
end $$;

create or replace function public.klaim_eceran_pending(
  p_ref_id text, p_tryout_id uuid
) returns text
language plpgsql security definer set search_path = public as $$
declare
  v_uid    uuid := auth.uid();
  v_email  text;
  v_trx    transaksi%rowtype;
  v_tryout tryout%rowtype;
  v_sampai timestamptz;
begin
  if v_uid is null then raise exception 'HARUS_LOGIN'; end if;
  if not public.cek_sesi_aktif() then raise exception 'SESI_BERGANTI'; end if;
  if p_ref_id is null or btrim(p_ref_id) = '' or char_length(p_ref_id) > 200 then
    raise exception 'TRANSAKSI_TIDAK_ADA';
  end if;

  select email into v_email from profiles where id = v_uid;
  if v_email is null then raise exception 'HARUS_LOGIN'; end if;

  select * into v_trx from transaksi where ref_id = btrim(p_ref_id) for update;
  if not found then raise exception 'TRANSAKSI_TIDAK_ADA'; end if;
  if lower(btrim(coalesce(v_trx.email, ''))) <> lower(btrim(v_email)) then
    raise exception 'BUKAN_MILIK_ANDA';
  end if;
  if v_trx.jenis <> 'eceran' then raise exception 'BUKAN_ECERAN'; end if;

  if v_trx.status = 'diterapkan' then
    if v_trx.tryout_id = p_tryout_id then return 'duplikat'; end if;
    raise exception 'SUDAH_DITERAPKAN';
  end if;
  if v_trx.status <> 'pending_user' then raise exception 'TIDAK_BISA_DIKLAIM'; end if;
  if v_trx.tryout_id is not null then raise exception 'SUDAH_ADA_TRYOUT'; end if;

  select * into v_tryout from tryout
   where id = p_tryout_id and aktif and not gratis;
  if not found then raise exception 'TRYOUT_TIDAK_ADA'; end if;

  if exists (
    select 1 from akses_eceran
     where user_id = v_uid and tryout_id = p_tryout_id and berlaku_sampai > now()
  ) then
    raise exception 'SUDAH_AKSES';
  end if;

  v_sampai := (select (nilai #>> '{}')::timestamptz
                 from pengaturan where kunci = 'premium_berlaku_sampai');

  insert into akses_eceran (user_id, tryout_id, transaksi_id, berlaku_sampai)
  values (v_uid, p_tryout_id, v_trx.id, v_sampai)
  on conflict (user_id, tryout_id) do update
    set transaksi_id = excluded.transaksi_id,
        berlaku_sampai = greatest(akses_eceran.berlaku_sampai, excluded.berlaku_sampai);

  update transaksi
     set status = 'diterapkan',
         user_id = v_uid,
         tryout_id = p_tryout_id,
         diterapkan_at = now()
   where id = v_trx.id;

  update pesanan_eceran
     set status = 'selesai', transaksi_id = v_trx.id, updated_at = now()
   where user_id = v_uid and tryout_id = p_tryout_id and status = 'menunggu';

  return 'diterapkan';
end $$;

revoke execute on function public.klaim_eceran_pending(text, uuid) from public, anon;
grant execute on function public.klaim_eceran_pending(text, uuid) to authenticated;
