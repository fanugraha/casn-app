-- Bucket privat untuk gambar soal dan opsi.
-- Tulis/kelola hanya admin; peserta membaca lewat signed URL yang dibuat server.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'soal',
  'soal',
  false,
  5242880,
  array['image/png', 'image/jpeg', 'image/webp']
)
on conflict (id) do nothing;

do $$
begin
  if not exists (
    select 1 from pg_policies
     where schemaname = 'storage'
       and tablename = 'objects'
       and policyname = 'Admin kelola gambar soal'
  ) then
    create policy "Admin kelola gambar soal"
      on storage.objects
      for all
      to authenticated
      using (bucket_id = 'soal' and is_admin())
      with check (bucket_id = 'soal' and is_admin());
  end if;
end $$;
