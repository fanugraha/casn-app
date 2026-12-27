import type { Metadata } from "next";
import { Card } from "@/components/ui-ext/Card";

export const metadata: Metadata = {
  title: "Syarat & Ketentuan",
  description:
    "Syarat dan ketentuan penggunaan layanan Tryout SKD CPNS.",
};

const BAGIAN = [
  {
    judul: "1. Penerimaan ketentuan",
    isi: [
      "Dengan membuat akun atau menggunakan layanan Tryout SKD CPNS, kamu dianggap telah membaca dan menyetujui syarat dan ketentuan ini.",
      "Layanan ditujukan untuk persiapan seleksi SKD CPNS dan bukan merupakan situs resmi instansi pemerintah.",
    ],
  },
  {
    judul: "2. Akun dan keamanan",
    isi: [
      "Kamu bertanggung jawab menjaga kerahasiaan password dan seluruh aktivitas yang terjadi di akunmu.",
      "Satu akun bersifat pribadi. Jangan membagikan akun kepada orang lain untuk menghindari penyalahgunaan akses.",
    ],
  },
  {
    judul: "3. Tryout gratis dan Paket Lengkap",
    isi: [
      "Setiap akun berhak mencoba 1 tryout gratis sesuai ketersediaan paket yang aktif.",
      "Paket Lengkap merupakan pembayaran sekali yang membuka seluruh tryout premium dan pembahasan sampai tanggal akhir akses yang berlaku saat pembelian.",
      "Akses premium terikat pada akun dengan email yang sama dengan email pembayaran di Lynk.id.",
    ],
  },
  {
    judul: "4. Pembayaran",
    isi: [
      "Pembayaran diproses melalui Lynk.id. Harga yang berlaku ditampilkan di dashboard sebelum kamu melanjutkan pembayaran.",
      "Status premium aktif otomatis setelah pembayaran berhasil diverifikasi. Bila pembayaran belum tercatat, hubungi kami melalui halaman Kontak.",
    ],
  },
  {
    judul: "5. Penggunaan konten",
    isi: [
      "Seluruh soal, pembahasan, dan materi di platform ini dilindungi hak cipta dan hanya untuk keperluan belajar pribadi.",
      "Dilarang menyalin, menjual, atau menyebarluaskan soal dan pembahasan tanpa izin tertulis dari pengelola.",
    ],
  },
  {
    judul: "6. Batas tanggung jawab",
    isi: [
      "Kami berupaya menjaga layanan tetap tersedia dan akurat, namun tidak menjamin bebas dari gangguan teknis sewaktu-waktu.",
      "Hasil tryout bersifat simulasi untuk latihan dan tidak menjadi jaminan kelulusan pada seleksi yang sebenarnya.",
    ],
  },
  {
    judul: "7. Perubahan ketentuan",
    isi: [
      "Ketentuan ini dapat diperbarui sewaktu-waktu. Perubahan penting akan diumumkan melalui halaman ini.",
    ],
  },
];

export default function SyaratPage() {
  return (
    <div className="w-full max-w-3xl">
      <article className="flex flex-col gap-5">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-brand-700 sm:text-3xl">
            Syarat & Ketentuan
          </h1>
          <p className="mt-1 text-xs text-neutral-500">
            Terakhir diperbarui: 20 Desember 2026
          </p>
        </div>

        <Card className="flex flex-col gap-5">
          {BAGIAN.map((bagian) => (
            <section key={bagian.judul} className="flex flex-col gap-2">
              <h2 className="font-display text-base font-bold text-slate-800">
                {bagian.judul}
              </h2>
              {bagian.isi.map((paragraf) => (
                <p
                  key={paragraf}
                  className="text-sm leading-relaxed text-neutral-600"
                >
                  {paragraf}
                </p>
              ))}
            </section>
          ))}
        </Card>
      </article>
    </div>
  );
}
