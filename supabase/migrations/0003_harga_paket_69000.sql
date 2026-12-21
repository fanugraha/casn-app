-- Ubah harga Paket Lengkap menjadi Rp69.000 sesuai keputusan owner.
update pengaturan
   set nilai = '69000'::jsonb,
       updated_at = now()
 where kunci = 'harga_paket';
