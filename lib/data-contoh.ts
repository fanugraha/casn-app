// Data contoh khusus tahap UI. Ganti dengan query Supabase saat integrasi.

export type KategoriSoal = "twk" | "tiu" | "tkp";

export const LABEL_KATEGORI: Record<KategoriSoal, string> = {
  twk: "TWK",
  tiu: "TIU",
  tkp: "TKP",
};

export type OpsiContoh = {
  id: string;
  label: "A" | "B" | "C" | "D" | "E";
  teks: string;
  nilai: number;
  gambarUrl?: string | null;
  gambarPreviewUrl?: string | null;
};

export type SoalPembahasanContoh = {
  nomor: number;
  soalId: string;
  kategori: KategoriSoal;
  subTopik: string;
  pertanyaan: string;
  gambarUrl?: string | null;
  opsi: OpsiContoh[];
  opsiDipilihId: string | null;
  pembahasan: string;
};

export type SesiRiwayatContoh = {
  id: string;
  judul: string;
  selesaiAt: string;
  skorTwk: number;
  skorTiu: number;
  skorTkp: number;
  skorTotal: number;
  lulus: boolean;
  bolehPembahasan?: boolean;
};

export const SESI_CONTOH_ID = "11111111-1111-4111-8111-111111111111";

export const AMBANG_BATAS_CONTOH: Record<KategoriSoal, number> = {
  twk: 65,
  tiu: 80,
  tkp: 166,
};

export const RIWAYAT_CONTOH: SesiRiwayatContoh[] = [
  {
    id: SESI_CONTOH_ID,
    judul: "Tryout SKD CPNS — Simulasi 1",
    selesaiAt: "2026-12-18T11:25:00.000Z",
    skorTwk: 70,
    skorTiu: 85,
    skorTkp: 172,
    skorTotal: 327,
    lulus: true,
  },
  {
    id: "22222222-2222-4222-8222-222222222222",
    judul: "Tryout SKD CPNS — Simulasi 2",
    selesaiAt: "2026-12-14T08:10:00.000Z",
    skorTwk: 55,
    skorTiu: 75,
    skorTkp: 160,
    skorTotal: 290,
    lulus: false,
  },
  {
    id: "33333333-3333-4333-8333-333333333333",
    judul: "Tryout SKD CPNS — Simulasi 3",
    selesaiAt: "2026-12-09T13:40:00.000Z",
    skorTwk: 65,
    skorTiu: 70,
    skorTkp: 168,
    skorTotal: 303,
    lulus: false,
  },
];

export const PEMBAHASAN_CONTOH: SoalPembahasanContoh[] = [
  {
    nomor: 1,
    soalId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    kategori: "twk",
    subTopik: "Pancasila",
    pertanyaan:
      "Sila keempat Pancasila menekankan pentingnya musyawarah untuk mencapai mufakat. Pernyataan berikut yang paling mencerminkan pengamalan sila tersebut dalam kehidupan berbangsa adalah ...",
    opsi: [
      {
        id: "opsi-1a",
        label: "A",
        teks: "Menerima keputusan bersama meskipun berbeda pendapat di awal musyawarah",
        nilai: 5,
      },
      {
        id: "opsi-1b",
        label: "B",
        teks: "Mengutamakan suara mayoritas tanpa mendengarkan kelompok minoritas",
        nilai: 0,
      },
      {
        id: "opsi-1c",
        label: "C",
        teks: "Memaksakan pendapat sendiri agar musyawarah cepat selesai",
        nilai: 0,
      },
      {
        id: "opsi-1d",
        label: "D",
        teks: "Menghindari musyawarah bila ada perbedaan pandangan",
        nilai: 0,
      },
      {
        id: "opsi-1e",
        label: "E",
        teks: "Menyerahkan seluruh keputusan kepada satu orang yang dianggap paling tahu",
        nilai: 0,
      },
    ],
    opsiDipilihId: "opsi-1a",
    pembahasan:
      "Musyawarah mufakat menuntut setiap pihak menghargai proses pengambilan keputusan bersama. Setelah keputusan disepakati, seluruh peserta musyawarah bertanggung jawab menjalankannya, termasuk mereka yang semula berbeda pendapat.",
  },
  {
    nomor: 2,
    soalId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
    kategori: "twk",
    subTopik: "Sejarah Indonesia",
    pertanyaan:
      "Sidang BPUPKI pada 29 Mei–1 Juni 1945 membahas hal utama, yaitu ...",
    opsi: [
      { id: "opsi-2a", label: "A", teks: "Rancangan bentuk negara dan dasar negara", nilai: 5 },
      { id: "opsi-2b", label: "B", teks: "Naskah proklamasi kemerdekaan", nilai: 0 },
      { id: "opsi-2c", label: "C", teks: "Susunan kabinet pertama Republik Indonesia", nilai: 0 },
      { id: "opsi-2d", label: "D", teks: "Anggaran dasar partai politik", nilai: 0 },
      { id: "opsi-2e", label: "E", teks: "Perjanjian pengakuan kedaulatan", nilai: 0 },
    ],
    opsiDipilihId: "opsi-2c",
    pembahasan:
      "Sidang pertama BPUPKI (29 Mei–1 Juni 1945) membahas dasar negara untuk Indonesia merdeka. Usulan-usulan yang disampaikan menjadi bahan perumusan Piagam Jakarta oleh Panitia Sembilan.",
  },
  {
    nomor: 3,
    soalId: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
    kategori: "tiu",
    subTopik: "Deret angka",
    pertanyaan: "Lanjutan pola bilangan berikut adalah: 3, 6, 12, 24, ...",
    opsi: [
      { id: "opsi-3a", label: "A", teks: "30", nilai: 0 },
      { id: "opsi-3b", label: "B", teks: "36", nilai: 0 },
      { id: "opsi-3c", label: "C", teks: "48", nilai: 5 },
      { id: "opsi-3d", label: "D", teks: "54", nilai: 0 },
      { id: "opsi-3e", label: "E", teks: "60", nilai: 0 },
    ],
    opsiDipilihId: "opsi-3c",
    pembahasan:
      "Setiap suku diperoleh dengan mengalikan suku sebelumnya dengan 2. Jadi suku berikutnya adalah 24 × 2 = 48.",
  },
  {
    nomor: 4,
    soalId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
    kategori: "tiu",
    subTopik: "Silogisme",
    pertanyaan:
      "Semua pegawai yang disiplin hadir tepat waktu. Rina adalah pegawai yang disiplin. Kesimpulan yang tepat adalah ...",
    opsi: [
      { id: "opsi-4a", label: "A", teks: "Rina selalu hadir tepat waktu", nilai: 5 },
      { id: "opsi-4b", label: "B", teks: "Rina kadang datang terlambat", nilai: 0 },
      { id: "opsi-4c", label: "C", teks: "Rina bukan pegawai disiplin", nilai: 0 },
      { id: "opsi-4d", label: "D", teks: "Semua yang hadir tepat waktu adalah Rina", nilai: 0 },
      { id: "opsi-4e", label: "E", teks: "Tidak dapat disimpulkan", nilai: 0 },
    ],
    opsiDipilihId: null,
    pembahasan:
      "Premis mayor: semua pegawai disiplin hadir tepat waktu. Premis minor: Rina pegawai disiplin. Dengan modus ponens, Rina pasti hadir tepat waktu.",
  },
  {
    nomor: 5,
    soalId: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
    kategori: "tkp",
    subTopik: "Pelayanan publik",
    pertanyaan:
      "Seorang warga mengeluh karena berkasnya belum selesai padahal ia sudah menunggu lama. Sikap Anda sebagai petugas pelayanan adalah ...",
    opsi: [
      {
        id: "opsi-5a",
        label: "A",
        teks: "Menjelaskan proses yang sedang berjalan dengan sopan dan mengecek status berkasnya",
        nilai: 5,
      },
      {
        id: "opsi-5b",
        label: "B",
        teks: "Meminta warga menunggu tanpa penjelasan karena semua proses berjalan berurutan",
        nilai: 2,
      },
      {
        id: "opsi-5c",
        label: "C",
        teks: "Mengalihkan warga ke petugas lain tanpa memastikan masalahnya ditangani",
        nilai: 2,
      },
      {
        id: "opsi-5d",
        label: "D",
        teks: "Menyarankan warga datang lagi besok agar tidak menambah antrean",
        nilai: 1,
      },
      {
        id: "opsi-5e",
        label: "E",
        teks: "Mengabaikan keluhan karena warga lain juga menunggu",
        nilai: 1,
      },
    ],
    opsiDipilihId: "opsi-5a",
    pembahasan:
      "Pelayanan publik yang baik mengedepankan komunikasi yang jelas, empati, dan tindak lanjut. Petugas perlu menjelaskan proses serta mengecek status berkas agar warga mendapat kepastian.",
  },
];

export type StatusSoal = "draf" | "review" | "siap" | "arsip";
export type LevelSoal = "mudah" | "sedang" | "sulit";

export type SoalAdminContoh = {
  id: string;
  kode: string;
  kategori: KategoriSoal;
  subTopik: string;
  level: LevelSoal;
  status: StatusSoal;
  dipakaiDi: string | null;
  pertanyaan: string;
  updatedAt: string;
  jumlahOpsi?: number;
  kunci?: string;
};

export const DAFTAR_SOAL_CONTOH: SoalAdminContoh[] = [
  {
    id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    kode: "TWK-0001",
    kategori: "twk",
    subTopik: "Pancasila",
    level: "sedang",
    status: "siap",
    dipakaiDi: "10000000-0000-4000-8000-000000000001",
    pertanyaan:
      "Sila keempat Pancasila menekankan pentingnya musyawarah untuk mencapai mufakat. Pernyataan berikut yang paling mencerminkan pengamalan sila tersebut adalah ...",
    updatedAt: "2026-12-19T04:15:00.000Z",
    jumlahOpsi: 5,
    kunci: "A benar (5)",
  },
  {
    id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
    kode: "TWK-0002",
    kategori: "twk",
    subTopik: "Sejarah Indonesia",
    level: "mudah",
    status: "siap",
    dipakaiDi: "10000000-0000-4000-8000-000000000001",
    pertanyaan:
      "Sidang BPUPKI pada 29 Mei–1 Juni 1945 membahas hal utama, yaitu ...",
    updatedAt: "2026-12-18T09:40:00.000Z",
    jumlahOpsi: 5,
    kunci: "A benar (5)",
  },
  {
    id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
    kode: "TIU-0001",
    kategori: "tiu",
    subTopik: "Deret angka",
    level: "mudah",
    status: "siap",
    dipakaiDi: "10000000-0000-4000-8000-000000000001",
    pertanyaan: "Lanjutan pola bilangan berikut adalah: 3, 6, 12, 24, ...",
    updatedAt: "2026-12-17T13:05:00.000Z",
    jumlahOpsi: 5,
    kunci: "C benar (5)",
  },
  {
    id: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
    kode: "TIU-0002",
    kategori: "tiu",
    subTopik: "Silogisme",
    level: "sedang",
    status: "siap",
    dipakaiDi: null,
    pertanyaan:
      "Semua pegawai yang disiplin hadir tepat waktu. Rina adalah pegawai yang disiplin. Kesimpulan yang tepat adalah ...",
    updatedAt: "2026-12-16T07:20:00.000Z",
    jumlahOpsi: 5,
    kunci: "A benar (5)",
  },
  {
    id: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
    kode: "TKP-0001",
    kategori: "tkp",
    subTopik: "Pelayanan publik",
    level: "sedang",
    status: "siap",
    dipakaiDi: "10000000-0000-4000-8000-000000000001",
    pertanyaan:
      "Seorang warga mengeluh karena berkasnya belum selesai padahal ia sudah menunggu lama. Sikap Anda sebagai petugas pelayanan adalah ...",
    updatedAt: "2026-12-15T10:55:00.000Z",
    jumlahOpsi: 5,
    kunci: "TKP 1–5",
  },
  {
    id: "ffffffff-ffff-4fff-8fff-ffffffffffff",
    kode: "TKP-0002",
    kategori: "tkp",
    subTopik: "Profesionalisme",
    level: "sulit",
    status: "review",
    dipakaiDi: null,
    pertanyaan:
      "Atasan memberi tugas mendadak yang harus selesai hari ini. Sikap Anda adalah ...",
    updatedAt: "2026-12-11T02:30:00.000Z",
    jumlahOpsi: 4,
    kunci: "Draf belum lengkap",
  },
];

export type TryoutAdminContoh = {
  id: string;
  judul: string;
  deskripsi: string;
  durasiMenit: number;
  gratis: boolean;
  aktif: boolean;
  urutan: number;
  jumlahSoal: number;
  twk: number;
  tiu: number;
  tkp: number;
  updatedAt: string;
};

export const DAFTAR_TRYOUT_ADMIN_CONTOH: TryoutAdminContoh[] = [
  {
    id: "10000000-0000-4000-8000-000000000001",
    judul: "Tryout SKD CPNS — Simulasi 1",
    deskripsi: "Simulasi lengkap 110 soal dengan komposisi resmi SKD.",
    durasiMenit: 100,
    gratis: true,
    aktif: true,
    urutan: 1,
    jumlahSoal: 110,
    twk: 30,
    tiu: 35,
    tkp: 45,
    updatedAt: "2026-12-19T06:00:00.000Z",
  },
  {
    id: "10000000-0000-4000-8000-000000000002",
    judul: "Tryout SKD CPNS — Simulasi 2",
    deskripsi: "Paket latihan lanjutan untuk peserta Paket Lengkap.",
    durasiMenit: 100,
    gratis: false,
    aktif: true,
    urutan: 2,
    jumlahSoal: 110,
    twk: 30,
    tiu: 35,
    tkp: 45,
    updatedAt: "2026-12-18T11:30:00.000Z",
  },
  {
    id: "10000000-0000-4000-8000-000000000003",
    judul: "Tryout SKD CPNS — Simulasi 3",
    deskripsi: "Draf penyusunan soal, belum diterbitkan.",
    durasiMenit: 100,
    gratis: false,
    aktif: false,
    urutan: 3,
    jumlahSoal: 64,
    twk: 18,
    tiu: 20,
    tkp: 26,
    updatedAt: "2026-12-12T03:45:00.000Z",
  },
];

export type TransaksiContoh = {
  id: string;
  refId: string;
  messageId: string;
  email: string;
  jumlah: number;
  status: "diterapkan" | "pending_user" | "perlu_cek";
  jenis?: "paket_lengkap" | "eceran" | "tidak_diketahui";
  tryoutId?: string | null;
  tryoutJudul?: string | null;
  createdAt: string;
  diterapkanAt: string | null;
};

export const DAFTAR_TRANSAKSI_CONTOH: TransaksiContoh[] = [
  {
    id: "20000000-0000-4000-8000-000000000001",
    refId: "LYNK-20261219-0001",
    messageId: "msg_8f1a2c",
    email: "dina.pratiwi@example.com",
    jumlah: 69000,
    status: "diterapkan",
    createdAt: "2026-12-19T09:12:00.000Z",
    diterapkanAt: "2026-12-19T09:12:04.000Z",
  },
  {
    id: "20000000-0000-4000-8000-000000000002",
    refId: "LYNK-20261219-0002",
    messageId: "msg_7b3d1e",
    email: "rizky.pratama@example.com",
    jumlah: 69000,
    status: "pending_user",
    createdAt: "2026-12-19T10:05:00.000Z",
    diterapkanAt: null,
  },
  {
    id: "20000000-0000-4000-8000-000000000003",
    refId: "LYNK-20261218-0007",
    messageId: "msg_1a9c4f",
    email: "siti.nurhaliza@example.com",
    jumlah: 49000,
    status: "perlu_cek",
    createdAt: "2026-12-18T14:22:00.000Z",
    diterapkanAt: null,
  },
  {
    id: "20000000-0000-4000-8000-000000000004",
    refId: "LYNK-20261218-0006",
    messageId: "msg_4e2b7a",
    email: "andi.saputra@example.com",
    jumlah: 69000,
    status: "diterapkan",
    createdAt: "2026-12-18T08:02:00.000Z",
    diterapkanAt: "2026-12-18T08:02:03.000Z",
  },
];

export type UserAdminContoh = {
  id: string;
  nama: string;
  email: string;
  role: "peserta" | "admin";
  premiumSampai: string | null;
  createdAt: string;
  jumlahSesi: number;
};

export const DAFTAR_USER_CONTOH: UserAdminContoh[] = [
  {
    id: "30000000-0000-4000-8000-000000000001",
    nama: "Dina Pratiwi",
    email: "dina.pratiwi@example.com",
    role: "peserta",
    premiumSampai: "2027-05-31T16:59:59.000Z",
    createdAt: "2026-12-01T03:20:00.000Z",
    jumlahSesi: 4,
  },
  {
    id: "30000000-0000-4000-8000-000000000002",
    nama: "Rizky Pratama",
    email: "rizky.pratama@example.com",
    role: "peserta",
    premiumSampai: null,
    createdAt: "2026-12-10T06:45:00.000Z",
    jumlahSesi: 1,
  },
  {
    id: "30000000-0000-4000-8000-000000000003",
    nama: "Admin Tryout",
    email: "admin@example.com",
    role: "admin",
    premiumSampai: "2027-05-31T16:59:59.000Z",
    createdAt: "2026-11-25T01:00:00.000Z",
    jumlahSesi: 0,
  },
  {
    id: "30000000-0000-4000-8000-000000000004",
    nama: "Siti Nurhaliza",
    email: "siti.nurhaliza@example.com",
    role: "peserta",
    premiumSampai: null,
    createdAt: "2026-12-18T02:10:00.000Z",
    jumlahSesi: 0,
  },
];

export const PENGATURAN_CONTOH = {
  ambangBatas: { twk: 65, tiu: 80, tkp: 166 },
  hargaPaket: 69000,
  hargaEceran: 5000,
  premiumBerlakuSampai: "2027-05-31T16:59:59.000Z",
  updatedAt: "2026-12-20T01:00:00.000Z",
};

export const RINGKASAN_ADMIN_CONTOH = {
  totalSoal: 342,
  soalAktif: 318,
  totalTryout: 3,
  peserta: 128,
  pesertaPremium: 47,
  transaksiPerluCek: 1,
  transaksiBulanIni: 23,
  pendapatanBulanIni: 1817000,
};
