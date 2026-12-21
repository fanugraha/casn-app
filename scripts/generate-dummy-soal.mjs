// Generator data dummy 4 paket tryout SKD CPNS (440 soal).
// Jalankan: node scripts/generate-dummy-soal.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const OUT_DIR = join(process.cwd(), "dummy-soal");
const PAKET = 4;

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randInt(rng, min, max) {
  return Math.floor(rng() * (max - min + 1)) + min;
}

function pick(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}

function shuffle(arr, rng) {
  const hasil = [...arr];
  for (let i = hasil.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [hasil[i], hasil[j]] = [hasil[j], hasil[i]];
  }
  return hasil;
}

function fmt(n) {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function opsiNumerik(ans, rng, format = (v) => String(v)) {
  const kandidat = new Set();
  const step = ans >= 100000 ? 1000 : ans >= 10000 ? 100 : ans >= 1000 ? 10 : 1;
  const persen = [5, 10, 15, 20, 25, 30, 40, 50];
  const daftarOffset = [];
  for (const p of persen) {
    const off = Math.max(step, Math.round((ans * p) / 100 / step) * step);
    daftarOffset.push(off, -off);
  }
  for (const off of [1, -1, 2, -2, 3, -3, 4, -4, 5, -5]) {
    daftarOffset.push(off * step);
  }
  for (const off of shuffle(daftarOffset, rng)) {
    const v = ans + off;
    if (v > 0 && v !== ans) kandidat.add(v);
    if (kandidat.size === 4) break;
  }
  let t = ans + step;
  while (kandidat.size < 4) {
    if (t > 0 && t !== ans) kandidat.add(t);
    t += step;
  }
  return { benar: format(ans), salah: [...kandidat].map(format) };
}

// =====================================================================
// TWK
// =====================================================================

const sila = [
  { no: 1, nama: "Ketuhanan Yang Maha Esa", lambang: "bintang" },
  { no: 2, nama: "Kemanusiaan yang adil dan beradab", lambang: "rantai" },
  { no: 3, nama: "Persatuan Indonesia", lambang: "pohon beringin" },
  { no: 4, nama: "Kerakyatan yang dipimpin oleh hikmat kebijaksanaan dalam permusyawaratan/perwakilan", lambang: "kepala banteng" },
  { no: 5, nama: "Keadilan sosial bagi seluruh rakyat Indonesia", lambang: "padi dan kapas" },
];

const bankPancasila = [];
for (const s of sila) {
  const salahLambang = sila.filter((x) => x.no !== s.no).map((x) => x.lambang);
  bankPancasila.push({
    sub: "Pancasila",
    q: `Lambang sila ke-${s.no} Pancasila adalah ...`,
    benar: s.lambang,
    salah: salahLambang,
    bahas: `Sila ke-${s.no} Pancasila, yaitu "${s.nama}", dilambangkan dengan ${s.lambang} pada lambang negara Garuda Pancasila.`,
  });
}
for (const s of sila) {
  const salahNama = sila.filter((x) => x.no !== s.no).map((x) => x.nama);
  bankPancasila.push({
    sub: "Pancasila",
    q: `Bunyi sila ke-${s.no} Pancasila adalah ...`,
    benar: s.nama,
    salah: salahNama,
    bahas: `Bunyi sila ke-${s.no} Pancasila adalah "${s.nama}".`,
  });
}
const pengamalan = [
  ["Menghormati kebebasan orang lain dalam menjalankan ibadah sesuai agamanya merupakan pengamalan sila ke-...", 1, "Menghormati kebebasan beribadah mencerminkan sila pertama, Ketuhanan Yang Maha Esa."],
  ["Mengakui persamaan derajat, hak, dan kewajiban antarmanusia merupakan pengamalan sila ke-...", 2, "Pengakuan persamaan derajat dan hak asasi manusia merupakan inti sila kedua, Kemanusiaan yang adil dan beradab."],
  ["Mengutamakan kepentingan bangsa dan negara di atas kepentingan pribadi dan golongan merupakan pengamalan sila ke-...", 3, "Sikap mengutamakan persatuan dan kepentingan bangsa merupakan pengamalan sila ketiga, Persatuan Indonesia."],
  ["Menyelesaikan masalah bersama dengan musyawarah untuk mencapai mufakat merupakan pengamalan sila ke-...", 4, "Musyawarah untuk mufakat merupakan ciri pengamalan sila keempat, Kerakyatan yang dipimpin oleh hikmat kebijaksanaan dalam permusyawaratan/perwakilan."],
  ["Bersikap adil dan menghargai hasil karya orang lain merupakan pengamalan sila ke-...", 5, "Sikap adil dan menghargai karya orang lain merupakan pengamalan sila kelima, Keadilan sosial bagi seluruh rakyat Indonesia."],
];
for (const [q, no, bahas] of pengamalan) {
  bankPancasila.push({
    sub: "Pancasila",
    q,
    benar: `Sila ke-${no}`,
    salah: sila.filter((s) => s.no !== no).map((s) => `Sila ke-${s.no}`),
    bahas,
  });
}
const sejarahPancasila = [
  ["Pancasila disahkan sebagai dasar negara oleh PPKI pada tanggal ...", "18 Agustus 1945", ["1 Juni 1945", "22 Juni 1945", "17 Agustus 1945", "29 Mei 1945"], "Pancasila disahkan sebagai dasar negara dalam sidang PPKI pada 18 Agustus 1945, bersamaan dengan pengesahan UUD 1945."],
  ["Hari Lahir Pancasila diperingati pada tanggal ...", "1 Juni 1945", ["18 Agustus 1945", "22 Juni 1945", "17 Agustus 1945", "28 Oktober 1928"], "Hari Lahir Pancasila diperingati setiap 1 Juni, merujuk pada pidato Ir. Soekarno dalam sidang BPUPKI tahun 1945."],
  ["Piagam Jakarta dirumuskan oleh Panitia Sembilan pada tanggal ...", "22 Juni 1945", ["29 Mei 1945", "1 Juni 1945", "18 Agustus 1945", "17 Agustus 1945"], "Panitia Sembilan merumuskan Piagam Jakarta (Jakarta Charter) pada 22 Juni 1945."],
  ["Tokoh yang mengusulkan rumusan dasar negara pada sidang BPUPKI tanggal 29 Mei 1945 adalah ...", "Mohammad Yamin", ["Soekarno", "Soepomo", "Mohammad Hatta", "Ahmad Soebardjo"], "Pada 29 Mei 1945, Mohammad Yamin menyampaikan usulan rumusan dasar negara dalam sidang BPUPKI."],
  ["Tokoh yang mengusulkan rumusan dasar negara pada sidang BPUPKI tanggal 31 Mei 1945 adalah ...", "Soepomo", ["Soekarno", "Mohammad Yamin", "Mohammad Hatta", "Ki Hajar Dewantara"], "Pada 31 Mei 1945, Soepomo menyampaikan usulan rumusan dasar negara dalam sidang BPUPKI."],
  ["Tokoh yang menyampaikan pidato tentang dasar negara pada 1 Juni 1945 adalah ...", "Soekarno", ["Soepomo", "Mohammad Yamin", "Mohammad Hatta", "Tan Malaka"], "Pada 1 Juni 1945, Ir. Soekarno menyampaikan pidato yang memperkenalkan istilah Pancasila sebagai dasar negara."],
  ["Rumusan sila pertama Piagam Jakarta diubah menjadi \"Ketuhanan Yang Maha Esa\" terutama untuk ...", "menjaga persatuan dan menghormati keberagaman agama", ["mempercepat sidang PPKI", "menyesuaikan diri dengan negara lain", "memperkuat kekuasaan presiden", "menghapus peran tokoh daerah"], "Perubahan rumusan sila pertama dilakukan untuk mengakomodasi aspirasi berbagai golongan agama demi menjaga persatuan bangsa."],
  ["Pancasila secara resmi tercantum dalam ...", "Pembukaan UUD 1945 alinea keempat", ["Batang Tubuh UUD 1945 pasal 1", "Pembukaan UUD 1945 alinea pertama", "Piagam Jakarta bagian pembuka", "Ketetapan MPR tentang GBHN"], "Pancasila tercantum dalam alinea keempat Pembukaan UUD 1945 yang disahkan PPKI pada 18 Agustus 1945."],
  ["Kedudukan Pancasila bagi bangsa Indonesia adalah ...", "dasar negara dan pandangan hidup bangsa", ["lambang negara dan lagu kebangsaan", "peraturan pemerintah pengganti undang-undang", "dokumen sejarah yang tidak mengikat", "pedoman resmi partai politik"], "Pancasila berkedudukan sebagai dasar negara, ideologi nasional, dan pandangan hidup bangsa Indonesia."],
];
for (const [q, benar, salah, bahas] of sejarahPancasila) {
  bankPancasila.push({ sub: "Pancasila", q, benar, salah, bahas });
}

const bankUud = [
  ["Pasal 1 ayat (3) UUD NRI Tahun 1945 menyatakan bahwa Indonesia adalah negara ...", "hukum", ["kesatuan yang bersifat mutlak", "serikat yang berdaulat penuh", "federal yang terdesentralisasi", "monarki konstitusional"], "Pasal 1 ayat (3) UUD NRI Tahun 1945 berbunyi: \"Negara Indonesia adalah negara hukum.\""],
  ["Pasal 1 ayat (2) UUD NRI Tahun 1945 menyatakan bahwa kedaulatan berada di tangan rakyat dan dilaksanakan menurut ...", "Undang-Undang Dasar", ["kehendak presiden", "keputusan MPR", "peraturan daerah", "musyawarah para menteri"], "Pasal 1 ayat (2) menegaskan kedaulatan rakyat dilaksanakan menurut Undang-Undang Dasar."],
  ["Pasal 29 ayat (2) UUD NRI Tahun 1945 menjamin ...", "kemerdekaan setiap penduduk untuk memeluk agama dan beribadat menurut agamanya", ["kebebasan mendirikan partai politik", "hak untuk tidak membayar pajak", "kebebasan tanpa batas di media sosial", "hak istimewa bagi pejabat negara"], "Pasal 29 ayat (2) menjamin kemerdekaan tiap penduduk untuk memeluk agamanya masing-masing dan beribadat menurut agama dan kepercayaannya."],
  ["Pasal 31 ayat (1) UUD NRI Tahun 1945 menyatakan bahwa ...", "setiap warga negara berhak mendapat pendidikan", ["pendidikan hanya untuk warga yang mampu", "negara tidak wajib membiayai pendidikan", "pendidikan dasar hanya di kota besar", "sekolah swasta dilarang berdiri"], "Pasal 31 ayat (1) menegaskan hak setiap warga negara untuk mendapatkan pendidikan."],
  ["Pasal 33 ayat (3) UUD NRI Tahun 1945 menyatakan bahwa bumi, air, dan kekayaan alam yang terkandung di dalamnya dikuasai oleh negara untuk ...", "sebesar-besar kemakmuran rakyat", ["sebesar-besar keuntungan perusahaan asing", "kepentingan golongan penguasa", "cadangan anggaran pertahanan", "keperluan ekspor semata"], "Pasal 33 ayat (3) menegaskan penguasaan negara atas sumber daya alam untuk sebesar-besar kemakmuran rakyat."],
  ["Pasal 27 ayat (3) UUD NRI Tahun 1945 mengatur tentang ...", "hak dan kewajiban setiap warga negara ikut serta dalam upaya pembelaan negara", ["kebebasan berserikat dan berkumpul", "hak untuk mendapat pekerjaan yang layak", "kewajiban membayar pajak", "hak atas status kewarganegaraan"], "Pasal 27 ayat (3) menyatakan setiap warga negara berhak dan wajib ikut serta dalam upaya pembelaan negara."],
  ["Pasal 30 ayat (1) UUD NRI Tahun 1945 menyatakan bahwa setiap warga negara berhak dan wajib ikut serta dalam ...", "usaha pertahanan dan keamanan negara", ["pemilihan kepala daerah", "penyusunan anggaran negara", "pengangkatan menteri", "pembentukan undang-undang"], "Pasal 30 ayat (1) mengatur hak dan kewajiban warga negara dalam usaha pertahanan dan keamanan negara."],
  ["Masa jabatan Presiden dan Wakil Presiden Republik Indonesia menurut Pasal 7 UUD NRI Tahun 1945 adalah ...", "lima tahun dan dapat dipilih kembali untuk satu kali masa jabatan", ["empat tahun dan dapat dipilih kembali tanpa batas", "lima tahun dan tidak dapat dipilih kembali", "enam tahun dan dapat dipilih kembali satu kali", "tiga tahun dan dapat dipilih kembali dua kali"], "Pasal 7 menetapkan masa jabatan Presiden dan Wakil Presiden lima tahun, dan dapat dipilih kembali untuk satu kali masa jabatan."],
  ["Lembaga negara yang berwenang mengubah dan menetapkan Undang-Undang Dasar menurut Pasal 3 UUD NRI Tahun 1945 adalah ...", "Majelis Permusyawaratan Rakyat", ["Dewan Perwakilan Rakyat", "Mahkamah Konstitusi", "Presiden", "Dewan Perwakilan Daerah"], "Pasal 3 ayat (1) menyatakan MPR berwenang mengubah dan menetapkan Undang-Undang Dasar."],
  ["Pasal 20 ayat (1) UUD NRI Tahun 1945 menyatakan bahwa Dewan Perwakilan Rakyat memegang kekuasaan ...", "membentuk undang-undang", ["menetapkan anggaran daerah", "mengangkat duta besar", "mengadili sengketa pemilu", "menetapkan kebijakan moneter"], "Pasal 20 ayat (1) menyebut DPR memegang kekuasaan membentuk undang-undang."],
  ["Pasal 23 ayat (1) UUD NRI Tahun 1945 mengatur bahwa Anggaran Pendapatan dan Belanja Negara ditetapkan dengan ...", "undang-undang", ["peraturan presiden", "keputusan menteri keuangan", "peraturan daerah", "instruksi presiden"], "Pasal 23 ayat (1) menyatakan APBN ditetapkan dengan undang-undang."],
  ["Pasal 24 ayat (1) UUD NRI Tahun 1945 menyatakan kekuasaan kehakiman dilakukan oleh ...", "Mahkamah Agung dan badan peradilan di bawahnya", ["Mahkamah Konstitusi dan Komisi Yudisial", "Presiden dan para menteri", "DPR dan DPD", "Kejaksaan Agung dan Kepolisian"], "Pasal 24 ayat (1) menyebut kekuasaan kehakiman dilakukan oleh Mahkamah Agung dan badan peradilan di bawahnya dalam lingkungan peradilan umum, agama, militer, dan tata usaha negara."],
  ["Pasal 28A UUD NRI Tahun 1945 menjamin hak setiap orang untuk ...", "hidup serta mempertahankan hidup dan kehidupannya", ["mendapat jabatan publik tanpa syarat", "mendirikan negara baru", "menolak membayar pajak", "mengabaikan putusan pengadilan"], "Pasal 28A menyatakan setiap orang berhak untuk hidup serta berhak mempertahankan hidup dan kehidupannya."],
  ["Amandemen UUD 1945 dilakukan sebanyak ... kali pada periode 1999–2002.", "4", ["2", "3", "5", "6"], "MPR melakukan amandemen UUD 1945 sebanyak empat kali, yaitu tahun 1999, 2000, 2001, dan 2002."],
  ["UUD 1945 disahkan oleh ... pada 18 Agustus 1945.", "PPKI", ["BPUPKI", "KNIP", "MPR", "DPR"], "UUD 1945 disahkan oleh Panitia Persiapan Kemerdekaan Indonesia (PPKI) pada 18 Agustus 1945."],
  ["Tujuan negara Indonesia dirumuskan dalam Pembukaan UUD 1945 alinea ...", "keempat", ["pertama", "kedua", "ketiga", "kelima"], "Tujuan negara, yaitu melindungi segenap bangsa, memajukan kesejahteraan umum, mencerdaskan kehidupan bangsa, dan ikut melaksanakan ketertiban dunia, terdapat pada alinea keempat Pembukaan UUD 1945."],
  ["Pernyataan bahwa kemerdekaan adalah hak segala bangsa terdapat dalam Pembukaan UUD 1945 alinea ...", "pertama", ["kedua", "ketiga", "keempat", "kelima"], "Alinea pertama Pembukaan UUD 1945 memuat pernyataan bahwa kemerdekaan adalah hak segala bangsa dan penjajahan harus dihapuskan."],
  ["Alinea kedua Pembukaan UUD 1945 memuat pernyataan tentang ...", "perjuangan pergerakan kemerdekaan Indonesia yang telah sampai pada saat yang berbahagia", ["pembentukan panitia sembilan", "rumusan tujuan negara", "pengesahan UUD 1945", "pemilihan presiden dan wakil presiden"], "Alinea kedua menggambarkan perjalanan perjuangan pergerakan kemerdekaan Indonesia hingga saat yang berbahagia dan aman serta sentosa."],
  ["Alinea ketiga Pembukaan UUD 1945 memuat pernyataan tentang ...", "kemerdekaan Indonesia atas berkat rahmat Allah dan kehendak-Nya", ["dasar negara Pancasila", "tujuan negara Indonesia", "pembentukan BPUPKI", "sistem pemerintahan daerah"], "Alinea ketiga memuat pernyataan kemerdekaan Indonesia atas berkat rahmat Allah Yang Maha Kuasa dan dengan didorongkan oleh keinginan luhur."],
  ["Usul perubahan pasal-pasal UUD NRI Tahun 1945 dapat diajukan oleh sekurang-kurangnya ... anggota MPR.", "1/3", ["1/2", "2/3", "3/4", "semua"], "Pasal 37 ayat (1) UUD NRI Tahun 1945 menyatakan usul perubahan pasal-pasal diajukan oleh sekurang-kurangnya 1/3 dari jumlah anggota MPR."],
  ["Sidang MPR untuk mengubah UUD NRI Tahun 1945 dihadiri oleh sekurang-kurangnya ... anggota MPR.", "2/3", ["1/3", "1/2", "3/4", "seluruh"], "Pasal 37 ayat (2) menyatakan sidang MPR untuk mengubah pasal-pasal UUD dihadiri sekurang-kurangnya 2/3 dari jumlah anggota MPR."],
  ["Bentuk Negara Kesatuan Republik Indonesia tidak dapat dilakukan perubahan menurut ...", "Pasal 37 ayat (5) UUD NRI Tahun 1945", ["Pasal 1 ayat (1) UUD NRI Tahun 1945", "Pasal 27 ayat (3) UUD NRI Tahun 1945", "Pasal 33 ayat (3) UUD NRI Tahun 1945", "Pasal 18 ayat (1) UUD NRI Tahun 1945"], "Pasal 37 ayat (5) menegaskan khusus mengenai bentuk Negara Kesatuan Republik Indonesia tidak dapat dilakukan perubahan."],
  ["Pasal 18 ayat (1) UUD NRI Tahun 1945 mengatur bahwa Negara Kesatuan Republik Indonesia dibagi atas ...", "daerah-daerah provinsi dan daerah provinsi dibagi atas kabupaten dan kota", ["negara-negara bagian yang berdaulat", "wilayah administratif khusus di bawah presiden", "distrik dan kawasan ekonomi khusus saja", "provinsi yang berdiri sendiri tanpa koordinasi pusat"], "Pasal 18 ayat (1) mengatur pembagian NKRI atas daerah provinsi, dan daerah provinsi dibagi atas kabupaten dan kota."],
  ["Pasal 28J ayat (2) UUD NRI Tahun 1945 menyatakan bahwa dalam menjalankan hak dan kebebasannya, setiap orang wajib tunduk kepada ...", "pembatasan yang ditetapkan dengan undang-undang", ["kehendak pejabat daerah", "peraturan partai politik", "keputusan tokoh masyarakat", "kesepakatan antarindividu tanpa dasar hukum"], "Pasal 28J ayat (2) menyatakan setiap orang wajib tunduk kepada pembatasan yang ditetapkan dengan undang-undang untuk menjamin pengakuan serta penghormatan atas hak dan kebebasan orang lain."],
];

const bankNkri = [
  ["Deklarasi Djuanda yang dicetuskan pada 13 Desember 1957 berisi tentang ...", "penegasan bahwa laut wilayah Indonesia adalah satu kesatuan dengan daratan", ["pembentukan negara serikat", "pengakuan kemerdekaan Papua", "penetapan batas darat dengan Malaysia", "pembubaran VOC"], "Deklarasi Djuanda menegaskan bahwa laut di sekitar, di antara, dan di dalam kepulauan Indonesia merupakan satu kesatuan wilayah NKRI."],
  ["Laut teritorial Indonesia memiliki lebar ... dari garis pantai.", "12 mil laut", ["3 mil laut", "24 mil laut", "100 mil laut", "200 mil laut"], "Menurut ketentuan hukum laut, laut teritorial Indonesia selebar 12 mil laut diukur dari garis pangkal."],
  ["Zona Ekonomi Eksklusif (ZEE) Indonesia memiliki lebar hingga ... dari garis pangkal.", "200 mil laut", ["12 mil laut", "24 mil laut", "100 mil laut", "350 mil laut"], "ZEE Indonesia membentang hingga 200 mil laut dari garis pangkal, sesuai UNCLOS 1982."],
  ["Cara pandang bangsa Indonesia tentang diri dan lingkungannya yang mengutamakan persatuan wilayah disebut ...", "Wawasan Nusantara", ["Ketahanan Nasional", "Geopolitik Bebas Aktif", "Doktrin Monroe", "Politik Luar Negeri"], "Wawasan Nusantara adalah cara pandang bangsa Indonesia tentang diri dan lingkungannya yang mengutamakan persatuan dan kesatuan wilayah."],
  ["Kondisi dinamis bangsa Indonesia yang berisi keuletan dan ketangguhan menghadapi ancaman disebut ...", "Ketahanan Nasional", ["Wawasan Nusantara", "Otonomi Daerah", "Integrasi Nasional", "Bela Negara"], "Ketahanan Nasional adalah kondisi dinamis bangsa yang berisi keuletan dan ketangguhan dalam menghadapi dan mengatasi segala ancaman."],
  ["Sistem pertahanan dan keamanan rakyat semesta (Sishankamrata) diatur dalam UUD NRI Tahun 1945 ...", "Pasal 30 ayat (2)", ["Pasal 27 ayat (3)", "Pasal 29 ayat (2)", "Pasal 33 ayat (3)", "Pasal 18 ayat (1)"], "Pasal 30 ayat (2) menyatakan sistem pertahanan dan keamanan rakyat semesta melibatkan seluruh warga negara, wilayah, dan sumber daya nasional."],
  ["Bentuk negara Indonesia menurut Pasal 1 ayat (1) UUD NRI Tahun 1945 adalah ...", "negara kesatuan yang berbentuk republik", ["negara serikat yang berbentuk republik", "negara kesatuan yang berbentuk kerajaan", "negara federal yang berbentuk republik", "negara persemakmuran yang berdaulat"], "Pasal 1 ayat (1) menegaskan Negara Indonesia ialah Negara Kesatuan yang berbentuk Republik."],
  ["Berikut ini negara yang berbatasan darat langsung dengan wilayah Indonesia adalah ...", "Papua Nugini", ["Filipina", "Australia", "Singapura", "Brunei Darussalam"], "Indonesia berbatasan darat dengan Malaysia, Papua Nugini, dan Timor Leste."],
  ["Pulau terluar Indonesia yang terletak paling utara adalah ...", "Pulau Miangas", ["Pulau Rote", "Pulau Rondo", "Pulau Sebatik", "Pulau Nias"], "Pulau Miangas di Sulawesi Utara merupakan pulau terluar Indonesia yang terletak paling utara."],
  ["Pulau terluar Indonesia yang terletak paling selatan adalah ...", "Pulau Rote", ["Pulau Miangas", "Pulau Rondo", "Pulau Sebatik", "Pulau Natuna"], "Pulau Rote di Nusa Tenggara Timur merupakan pulau terluar Indonesia yang terletak paling selatan."],
  ["Pulau terluar Indonesia yang terletak paling barat adalah ...", "Pulau Rondo", ["Pulau Miangas", "Pulau Rote", "Pulau Sebatik", "Pulau Weh"], "Pulau Rondo di Aceh merupakan pulau terluar Indonesia yang terletak paling barat."],
  ["Pulau Sebatik di Kalimantan Utara berbatasan darat dengan negara ...", "Malaysia", ["Brunei Darussalam", "Filipina", "Papua Nugini", "Timor Leste"], "Pulau Sebatik terbagi dua, bagian utara merupakan wilayah Malaysia dan bagian selatan wilayah Indonesia."],
  ["Ancaman yang menggunakan kekuatan bersenjata oleh negara lain terhadap kedaulatan NKRI disebut ancaman ...", "militer", ["ideologi", "ekonomi", "sosial budaya", "teknologi"], "Ancaman militer adalah ancaman yang menggunakan kekuatan bersenjata yang terorganisasi dan dapat membahayakan kedaulatan negara."],
  ["Hak dan kewajiban warga negara untuk ikut serta dalam upaya pembelaan negara diatur dalam UUD NRI Tahun 1945 ...", "Pasal 27 ayat (3)", ["Pasal 28A", "Pasal 30 ayat (2)", "Pasal 31 ayat (1)", "Pasal 33 ayat (3)"], "Pasal 27 ayat (3) menyatakan setiap warga negara berhak dan wajib ikut serta dalam upaya pembelaan negara."],
  ["Kedaulatan wilayah NKRI meliputi wilayah ...", "darat, laut, dan udara", ["darat dan laut saja", "darat dan udara saja", "laut dan udara saja", "darat saja"], "Wilayah NKRI mencakup daratan, lautan, dan udara beserta kekayaan alam yang terkandung di dalamnya."],
  ["UNCLOS 1982 yang mengakui konsep negara kepulauan diratifikasi Indonesia melalui ...", "UU Nomor 17 Tahun 1985", ["UU Nomor 20 Tahun 1982", "UU Nomor 5 Tahun 1960", "UU Nomor 12 Tahun 2011", "UU Nomor 23 Tahun 2014"], "Indonesia meratifikasi UNCLOS 1982 melalui Undang-Undang Nomor 17 Tahun 1985."],
  ["Wilayah Indonesia terbentang dari ...", "Sabang sampai Merauke", ["Aceh sampai Bali", "Jakarta sampai Papua", "Sumatra sampai Kalimantan", "Sabang sampai Timor"], "Wilayah NKRI terbentang dari Sabang di ujung barat hingga Merauke di ujung timur."],
  ["Negara berkewajiban melindungi segenap bangsa Indonesia dan seluruh tumpah darah Indonesia, sesuai ...", "Pembukaan UUD 1945 alinea keempat", ["Pasal 30 ayat (1) UUD 1945", "Pembukaan UUD 1945 alinea pertama", "Pasal 27 ayat (1) UUD 1945", "Pasal 18 ayat (2) UUD 1945"], "Tujuan negara melindungi segenap bangsa dan seluruh tumpah darah Indonesia dirumuskan dalam alinea keempat Pembukaan UUD 1945."],
  ["Tujuan utama otonomi daerah dalam kerangka NKRI adalah ...", "mempercepat terwujudnya kesejahteraan masyarakat melalui peningkatan pelayanan publik", ["memisahkan diri dari pemerintah pusat", "memperkuat kekuasaan kepala daerah secara mutlak", "menghapus koordinasi dengan pemerintah pusat", "membentuk pemerintahan yang terpisah dari NKRI"], "Otonomi daerah bertujuan mempercepat kesejahteraan masyarakat melalui peningkatan pelayanan, pemberdayaan, dan peran serta masyarakat, bukan memisahkan diri dari NKRI."],
  ["Proses menyatukan berbagai perbedaan dalam masyarakat menjadi satu kesatuan yang utuh dan serasi disebut ...", "integrasi nasional", ["disintegrasi nasional", "akulturasi budaya", "mobilitas sosial", "diferensiasi sosial"], "Integrasi nasional adalah proses penyatuan berbagai kelompok budaya dan sosial ke dalam satu kesatuan wilayah dan pembentukan identitas nasional."],
  ["Sikap yang dapat memicu disintegrasi bangsa adalah ...", "primordialisme yang berlebihan dan ketidakadilan sosial", ["menghormati keberagaman budaya", "mengutamakan dialog dalam menyelesaikan konflik", "meningkatkan pemerataan pembangunan", "menegakkan hukum secara adil"], "Primordialisme berlebihan dan ketidakadilan sosial dapat menimbulkan kecemburuan dan konflik yang memicu disintegrasi bangsa."],
  ["Geostrategi Indonesia untuk mewujudkan tujuan nasional dikenal dengan ...", "Ketahanan Nasional", ["Wawasan Nusantara", "Politik Bebas Aktif", "Doktrin Wawasan Benua", "Strategi Pertahanan Semesta"], "Geostrategi Indonesia diwujudkan melalui Ketahanan Nasional sebagai kondisi dinamis bangsa dalam menghadapi ancaman."],
  ["Deklarasi Djuanda mengubah konsepsi wilayah laut Indonesia dari ...", "laut teritorial menjadi negara kepulauan", ["negara kepulauan menjadi laut teritorial", "perairan pedalaman menjadi laut bebas", "landas kontinen menjadi zona ekonomi eksklusif", "selat internasional menjadi laut teritorial"], "Deklarasi Djuanda 1957 mengubah konsepsi wilayah laut Indonesia dari laut teritorial menjadi negara kepulauan yang utuh."],
  ["Pengakuan dunia internasional terhadap konsepsi negara kepulauan Indonesia diperoleh melalui ...", "UNCLOS 1982", ["Deklarasi Djuanda 1957", "Konferensi Asia Afrika 1955", "Piagam Jakarta 1945", "Deklarasi Bangkok 1967"], "Konsepsi negara kepulauan Indonesia akhirnya diakui dunia internasional melalui Konvensi Hukum Laut PBB (UNCLOS) 1982."],
];

const bankBhinneka = [
  ["Semboyan Bhinneka Tunggal Ika berasal dari kitab ...", "Sutasoma karya Mpu Tantular", ["Negarakertagama karya Mpu Prapanca", "Pararaton karya Mpu Sedah", "Arjunawiwaha karya Mpu Kanwa", "Bharatayudha karya Mpu Panuluh"], "Semboyan Bhinneka Tunggal Ika diambil dari kitab Sutasoma karya Mpu Tantular pada masa Kerajaan Majapahit."],
  ["Bhinneka Tunggal Ika berasal dari bahasa ...", "Jawa Kuno", ["Sanskerta", "Melayu Kuno", "Kawi modern", "Palawa"], "Frasa Bhinneka Tunggal Ika berasal dari bahasa Jawa Kuno."],
  ["Makna semboyan Bhinneka Tunggal Ika adalah ...", "berbeda-beda tetapi tetap satu", ["bersatu untuk melawan perbedaan", "satu bahasa untuk semua daerah", "perbedaan adalah sumber konflik", "kesamaan budaya harus diutamakan"], "Bhinneka Tunggal Ika bermakna berbeda-beda tetapi tetap satu jua, menggambarkan persatuan dalam keberagaman."],
  ["Semboyan Bhinneka Tunggal Ika tertulis pada ...", "pita yang dicengkeram kaki Garuda Pancasila", ["perisai Garuda Pancasila", "mahkota Garuda Pancasila", "dada Garuda Pancasila", "sayap Garuda Pancasila"], "Semboyan Bhinneka Tunggal Ika dituliskan pada pita putih yang dicengkeram kaki Garuda Pancasila."],
  ["Peristiwa Sumpah Pemuda terjadi pada tanggal ...", "28 Oktober 1928", ["20 Mei 1908", "1 Juni 1945", "17 Agustus 1945", "10 November 1945"], "Sumpah Pemuda diikrarkan dalam Kongres Pemuda II pada 28 Oktober 1928."],
  ["Salah satu isi Sumpah Pemuda adalah pengakuan terhadap ...", "satu tanah air, satu bangsa, dan satu bahasa persatuan", ["satu agama untuk seluruh rakyat", "satu suku sebagai pemimpin bangsa", "satu partai politik nasional", "satu sistem pemerintahan daerah"], "Sumpah Pemuda mengikrarkan satu tanah air Indonesia, satu bangsa Indonesia, dan menjunjung bahasa persatuan bahasa Indonesia."],
  ["Sikap yang tepat terhadap perbedaan suku bangsa di lingkungan kerja adalah ...", "menghargai setiap suku dan tidak merendahkan suku lain", ["menganggap suku sendiri paling unggul", "memilih teman kerja berdasarkan suku", "menghindari rekan dari suku yang berbeda", "menertawakan logat bahasa daerah rekan"], "Menghargai setiap suku tanpa merendahkan suku lain merupakan wujud sikap toleran dalam keberagaman."],
  ["Gotong royong dalam masyarakat majemuk merupakan wujud ...", "kerja sama dalam keberagaman untuk kepentingan bersama", ["persaingan antarkelompok", "upaya menyeragamkan budaya", "paksaan kelompok mayoritas", "pemisahan tugas berdasarkan suku"], "Gotong royong mencerminkan kerja sama warga yang berbeda latar belakang untuk mencapai kepentingan bersama."],
  ["Toleransi antarumat beragama diwujudkan dengan cara ...", "menghormati keyakinan orang lain tanpa memaksakan kehendak", ["mengikuti ibadah agama lain agar dianggap toleran", "melarang tetangga beribadah sesuai keyakinannya", "membatasi tempat ibadah agama minoritas", "mewajibkan semua orang memeluk agama yang sama"], "Toleransi berarti menghormati dan menghargai keyakinan orang lain tanpa memaksakan keyakinan sendiri."],
  ["Perpaduan dua budaya atau lebih yang masih memperlihatkan ciri khas budaya aslinya disebut ...", "akulturasi", ["asimilasi", "difusi", "akomodasi", "amalgamasi"], "Akulturasi adalah perpaduan budaya yang masih memperlihatkan ciri khas masing-masing budaya asli."],
  ["Peleburan dua budaya atau lebih menjadi budaya baru yang berbeda dari budaya asalnya disebut ...", "asimilasi", ["akulturasi", "enkulturasi", "difusi", "dominasi"], "Asimilasi adalah proses peleburan budaya yang menghasilkan budaya baru dan mengurangi ciri khas budaya asal."],
  ["Sikap menilai budaya lain dengan ukuran budaya sendiri disebut ...", "etnosentrisme", ["relativisme budaya", "pluralisme", "kosmopolitanisme", "multikulturalisme"], "Etnosentrisme adalah kecenderungan menilai budaya lain menggunakan standar budaya sendiri."],
  ["Contoh perilaku inklusif di lingkungan sekolah adalah ...", "berteman dengan semua siswa tanpa membedakan suku, agama, dan daerah asal", ["hanya berteman dengan siswa satu daerah", "menolak bekerja kelompok dengan siswa berbeda agama", "mengejek cara bicara siswa dari daerah lain", "mengelompokkan teman berdasarkan suku"], "Perilaku inklusif berarti menerima dan berteman dengan siapa pun tanpa membedakan latar belakang."],
  ["Perbedaan pendapat dalam musyawarah sebaiknya diselesaikan dengan cara ...", "berdialog dan mencari kesepakatan bersama secara demokratis", ["memaksakan pendapat mayoritas tanpa diskusi", "mengabaikan pendapat kelompok minoritas", "membubarkan forum musyawarah", "menyerahkan keputusan kepada pihak luar"], "Musyawarah menuntut dialog yang terbuka dan saling menghargai untuk mencapai kesepakatan bersama."],
  ["Konflik antarkelompok masyarakat dapat dicegah dengan ...", "membuka dialog dan menumbuhkan sikap saling menghormati", ["memperbesar perbedaan antarkelompok", "menghindari pertemuan antarwarga", "menyebarkan berita yang memprovokasi", "memihak salah satu kelompok secara terbuka"], "Dialog dan sikap saling menghormati dapat meredam prasangka dan mencegah konflik antarkelompok."],
  ["Berikut ini yang termasuk keragaman budaya Indonesia adalah ...", "pakaian adat, rumah adat, dan tari tradisional daerah", ["bahasa asing yang dipakai di sekolah", "produk elektronik impor", "sistem pemerintahan presidensial", "lembaga peradilan nasional"], "Pakaian adat, rumah adat, dan tari tradisional merupakan wujud keragaman budaya daerah di Indonesia."],
  ["Prinsip Bhinneka Tunggal Ika sejalan dengan sila Pancasila yang ke-...", "3", ["1", "2", "4", "5"], "Bhinneka Tunggal Ika menekankan persatuan dalam keberagaman, sejalan dengan sila ketiga, Persatuan Indonesia."],
  ["Keberagaman bangsa Indonesia meliputi ...", "suku, agama, ras, bahasa, dan budaya", ["hanya suku dan bahasa", "hanya agama dan ras", "hanya budaya daerah", "hanya bahasa daerah"], "Keberagaman Indonesia mencakup suku bangsa, agama, ras, bahasa, dan budaya."],
  ["Sikap menghormati bendera Merah Putih dan simbol negara merupakan wujud ...", "cinta tanah air dan persatuan bangsa", ["sikap primordialisme", "kebebasan tanpa aturan", "sikap etnosentrisme", "penolakan terhadap keberagaman"], "Menghormati bendera dan simbol negara merupakan wujud cinta tanah air yang memperkuat persatuan bangsa."],
  ["Tari Kecak merupakan tarian tradisional yang berasal dari daerah ...", "Bali", ["Aceh", "Sumatera Barat", "Jawa Timur", "Sulawesi Selatan"], "Tari Kecak berasal dari Bali dan dikenal sebagai tari pertunjukan yang diiringi nyanyian para penari."],
  ["Rumah Gadang merupakan rumah adat yang berasal dari daerah ...", "Sumatera Barat", ["Jawa Tengah", "Sulawesi Selatan", "Kalimantan Barat", "Nusa Tenggara Timur"], "Rumah Gadang adalah rumah adat suku Minangkabau di Sumatera Barat."],
  ["Rumah Tongkonan merupakan rumah adat yang berasal dari daerah ...", "Sulawesi Selatan", ["Sumatera Utara", "Papua", "Bali", "Maluku"], "Rumah Tongkonan adalah rumah adat suku Toraja di Sulawesi Selatan."],
  ["Sikap yang mencerminkan persatuan dalam keberagaman di bidang ekonomi adalah ...", "bangga menggunakan produk dalam negeri", ["membeli produk impor tanpa mempertimbangkan produk lokal", "menolak bekerja sama dengan pelaku usaha daerah lain", "menyebarkan informasi yang merugikan produk lokal", "menganggap produk daerah lain lebih rendah"], "Bangga menggunakan produk dalam negeri dapat memperkuat perekonomian nasional dan persatuan bangsa."],
  ["Upacara adat yang berbeda di masyarakat sebaiknya disikapi dengan ...", "menghormati pelaksanaannya tanpa memaksakan tradisi sendiri kepada orang lain", ["melarang pelaksanaan tradisi yang berbeda", "mewajibkan semua warga mengikuti satu tradisi", "mengejek tradisi yang dianggap tidak modern", "memisahkan diri dari kegiatan masyarakat"], "Menghormati tradisi orang lain tanpa memaksakan tradisi sendiri adalah wujud sikap toleran dalam masyarakat majemuk."],
];

const bankSejarah = [
  ["Kebangkitan Nasional Indonesia ditandai dengan berdirinya organisasi ... pada 20 Mei 1908.", "Budi Utomo", ["Sarekat Islam", "Indische Partij", "Perhimpunan Indonesia", "Partai Nasional Indonesia"], "Berdirinya Budi Utomo pada 20 Mei 1908 ditandai sebagai awal Kebangkitan Nasional Indonesia."],
  ["Sumpah Pemuda diikrarkan pada tanggal ...", "28 Oktober 1928", ["20 Mei 1908", "17 Agustus 1945", "1 Juni 1945", "10 November 1945"], "Sumpah Pemuda diikrarkan dalam Kongres Pemuda II pada 28 Oktober 1928."],
  ["Proklamasi Kemerdekaan Indonesia dibacakan pada tanggal ...", "17 Agustus 1945", ["18 Agustus 1945", "16 Agustus 1945", "1 Juni 1945", "28 Oktober 1928"], "Proklamasi Kemerdekaan Indonesia dibacakan pada 17 Agustus 1945 di Jalan Pegangsaan Timur No. 56, Jakarta."],
  ["Teks Proklamasi Kemerdekaan Indonesia dibacakan oleh ...", "Soekarno didampingi Mohammad Hatta", ["Mohammad Hatta didampingi Soekarno", "Soepomo didampingi Mohammad Yamin", "Ahmad Soebardjo didampingi Sutan Sjahrir", "Tan Malaka didampingi Soekarno"], "Teks Proklamasi dibacakan oleh Ir. Soekarno dan didampingi Drs. Mohammad Hatta."],
  ["Teks Proklamasi Kemerdekaan Indonesia disusun di rumah ...", "Laksamana Maeda", ["Mohammad Hatta", "Soekarno", "Ahmad Soebardjo", "Sutan Sjahrir"], "Perumusan teks Proklamasi dilakukan di rumah Laksamana Tadashi Maeda di Jalan Imam Bonjol No. 1, Jakarta."],
  ["UUD 1945 disahkan oleh PPKI pada tanggal ...", "18 Agustus 1945", ["17 Agustus 1945", "16 Agustus 1945", "1 Juni 1945", "22 Juni 1945"], "PPKI mengesahkan UUD 1945 pada sidang tanggal 18 Agustus 1945."],
  ["Lembaga yang dibentuk untuk mempersiapkan kemerdekaan Indonesia dan beranggotakan 62 orang adalah ...", "BPUPKI", ["PPKI", "KNIP", "Panitia Sembilan", "MPR"], "BPUPKI (Badan Penyelidik Usaha-usaha Persiapan Kemerdekaan Indonesia) beranggotakan 62 orang."],
  ["PPKI diketuai oleh ...", "Ir. Soekarno", ["Drs. Mohammad Hatta", "Mr. Soepomo", "Mohammad Yamin", "Ahmad Soebardjo"], "PPKI diketuai oleh Ir. Soekarno dengan wakil ketua Drs. Mohammad Hatta."],
  ["Peristiwa Rengasdengklok pada 16 Agustus 1945 terjadi karena ...", "golongan muda membawa Soekarno dan Hatta agar segera memproklamasikan kemerdekaan", ["Belanda menyerang markas pemuda", "Jepang menangkap para pemimpin nasional", "PPKI menolak mengesahkan UUD 1945", "para pemuda menolak membacakan teks Proklamasi"], "Peristiwa Rengasdengklok terjadi saat golongan muda membawa Soekarno dan Hatta ke Rengasdengklok agar segera memproklamasikan kemerdekaan tanpa pengaruh Jepang."],
  ["Kongres Pemuda II yang melahirkan Sumpah Pemuda diselenggarakan pada tahun ...", "1928", ["1908", "1945", "1926", "1930"], "Kongres Pemuda II diselenggarakan pada 27–28 Oktober 1928 dan melahirkan Sumpah Pemuda."],
  ["Organisasi pergerakan nasional pertama yang bersifat modern di Indonesia adalah ...", "Budi Utomo", ["Sarekat Dagang Islam", "Indische Partij", "Partai Komunis Indonesia", "Taman Siswa"], "Budi Utomo yang didirikan pada 20 Mei 1908 dianggap sebagai organisasi pergerakan nasional modern pertama."],
  ["Pendiri Budi Utomo adalah ...", "dr. Soetomo bersama para pelajar STOVIA", ["Ki Hajar Dewantara bersama para guru", "H.O.S. Tjokroaminoto bersama pedagang", "Tan Malaka bersama kaum buruh", "Mohammad Hatta bersama mahasiswa Belanda"], "Budi Utomo didirikan oleh dr. Soetomo bersama para pelajar STOVIA pada 20 Mei 1908."],
  ["Perang Diponegoro berlangsung pada tahun ...", "1825–1830", ["1805–1810", "1835–1840", "1850–1855", "1900–1905"], "Perang Diponegoro atau Perang Jawa berlangsung pada 1825–1830."],
  ["Pahlawan perempuan yang memimpin perlawanan terhadap Belanda di Aceh adalah ...", "Cut Nyak Dien", ["R.A. Kartini", "Dewi Sartika", "Maria Walanda Maramis", "Raden Ajeng Kartini"], "Cut Nyak Dien merupakan pahlawan perempuan dari Aceh yang memimpin perlawanan terhadap Belanda."],
  ["Kapitan Pattimura merupakan pahlawan nasional yang berasal dari daerah ...", "Maluku", ["Aceh", "Sumatera Barat", "Sulawesi Selatan", "Kalimantan Selatan"], "Kapitan Pattimura adalah pahlawan nasional dari Maluku yang memimpin perlawanan terhadap Belanda."],
  ["Panglima Besar Tentara Nasional Indonesia yang pertama adalah ...", "Jenderal Soedirman", ["Jenderal A.H. Nasution", "Jenderal Ahmad Yani", "Jenderal Soeharto", "Letnan Jenderal Urip Sumoharjo"], "Jenderal Soedirman dilantik sebagai Panglima Besar Tentara Keamanan Rakyat (cikal bakal TNI) yang pertama."],
  ["VOC didirikan pada tahun 1602 dan dibubarkan pada tahun ...", "1799", ["1808", "1811", "1815", "1830"], "VOC dibubarkan pada 31 Desember 1799 karena utang yang menumpuk dan korupsi."],
  ["Tanam paksa (cultuurstelsel) di Hindia Belanda dipelopori oleh ...", "Van den Bosch", ["Daendels", "Raffles", "Van Deventer", "Snouck Hurgronje"], "Sistem tanam paksa (cultuurstelsel) dipelopori oleh Gubernur Jenderal Johannes van den Bosch pada 1830."],
  ["Politik Etis yang diterapkan pemerintah kolonial Belanda memunculkan golongan ...", "terpelajar dari kalangan pribumi", ["pedagang asing", "tentara kolonial", "bangsawan feodal", "buruh pabrik"], "Politik Etis membuka akses pendidikan bagi pribumi sehingga memunculkan golongan terpelajar."],
  ["Pertempuran Surabaya yang memuncak pada 10 November 1945 diperingati sebagai ...", "Hari Pahlawan", ["Hari Kebangkitan Nasional", "Hari Sumpah Pemuda", "Hari Kemerdekaan", "Hari Pancasila"], "Pertempuran Surabaya pada 10 November 1945 diperingati sebagai Hari Pahlawan."],
  ["Hari Kartini diperingati setiap tanggal ...", "21 April", ["20 Mei", "1 Juni", "17 Agustus", "10 November"], "Hari Kartini diperingati setiap 21 April untuk mengenang R.A. Kartini."],
  ["Panitia Sembilan yang merumuskan Piagam Jakarta diketuai oleh ...", "Ir. Soekarno", ["Drs. Mohammad Hatta", "Mr. Soepomo", "Mohammad Yamin", "Ahmad Soebardjo"], "Panitia Sembilan diketuai oleh Ir. Soekarno dan beranggotakan sembilan tokoh perumus dasar negara."],
  ["BPUPKI dibentuk oleh pemerintah pendudukan Jepang pada tanggal ...", "29 April 1945", ["7 Agustus 1945", "1 Juni 1945", "17 Agustus 1945", "18 Agustus 1945"], "BPUPKI dibentuk oleh pemerintah pendudukan Jepang pada 29 April 1945."],
  ["PPKI dibentuk pada tanggal ...", "7 Agustus 1945", ["29 April 1945", "1 Juni 1945", "17 Agustus 1945", "18 Agustus 1945"], "PPKI dibentuk pada 7 Agustus 1945 sebagai pengganti BPUPKI."],
];

const bankTwk = {
  Pancasila: bankPancasila,
  "UUD 1945": bankUud,
  NKRI: bankNkri,
  "Bhinneka Tunggal Ika": bankBhinneka,
  "Sejarah Nasional": bankSejarah,
};

function soalTwkUntukPaket(paket) {
  const hasil = [];
  const urutanSub = Object.keys(bankTwk);
  for (const sub of urutanSub) {
    const bank = bankTwk[sub];
    if (bank.length !== 24) {
      throw new Error(`Bank TWK ${sub} harus 24 soal, ada ${bank.length}`);
    }
    for (const raw of bank.slice(paket * 6, paket * 6 + 6)) {
      const item = Array.isArray(raw)
        ? { q: raw[0], benar: raw[1], salah: raw[2], bahas: raw[3] }
        : raw;
      hasil.push({ subTopik: sub, ...item });
    }
  }
  return hasil;
}

// =====================================================================
// TIU
// =====================================================================

function buatDeret(paket, i, attempt = 0) {
  const rng = mulberry32(1000 + paket * 97 + i * 13 + attempt * 7919);
  const tipe = (paket * 8 + i) % 8;
  let seq;
  let jawab;
  let bahas;

  if (tipe === 0) {
    const a = randInt(rng, 3, 15) + paket * 17;
    const d = randInt(rng, 2, 9);
    seq = [0, 1, 2, 3, 4].map((k) => a + k * d);
    jawab = a + 5 * d;
    bahas = `Setiap suku bertambah ${d}. Jadi suku berikutnya adalah ${seq[4]} + ${d} = ${jawab}.`;
  } else if (tipe === 1) {
    const a = randInt(rng, 2, 5) + paket * 4;
    const r = pick(rng, [2, 3]);
    seq = [0, 1, 2, 3].map((k) => a * r ** k);
    jawab = a * r ** 4;
    bahas = `Setiap suku dikalikan ${r}. Jadi suku berikutnya adalah ${seq[3]} × ${r} = ${jawab}.`;
  } else if (tipe === 2) {
    const a = randInt(rng, 2, 10) + paket * 13;
    const d1 = randInt(rng, 2, 6);
    const d2 = randInt(rng, 3, 9);
    seq = [a, a + d1, a + d1 + d2, a + 2 * d1 + d2, a + 2 * d1 + 2 * d2];
    jawab = a + 3 * d1 + 2 * d2;
    bahas = `Pola selang-seling: +${d1}, +${d2}, +${d1}, +${d2}. Jadi suku berikutnya adalah ${seq[4]} + ${d1} = ${jawab}.`;
  } else if (tipe === 3) {
    const a = randInt(rng, 2, 7) + paket * 10;
    const b = randInt(rng, 2, 7) + paket * 10;
    seq = [a, b, a + b, a + 2 * b, 2 * a + 3 * b];
    jawab = 3 * a + 5 * b;
    bahas = `Setiap suku adalah jumlah dua suku sebelumnya (seperti deret Fibonacci). Jadi suku berikutnya adalah ${seq[3]} + ${seq[4]} = ${jawab}.`;
  } else if (tipe === 4) {
    const a = randInt(rng, 3, 9) + paket * 10;
    const tambah = randInt(rng, 0, 2);
    seq = [0, 1, 2, 3, 4].map((k) => (a + k) ** 2 + tambah);
    jawab = (a + 5) ** 2 + tambah;
    bahas = `Deret ini adalah bilangan kuadrat${tambah ? ` ditambah ${tambah}` : ""}: ${a}²${tambah ? `+${tambah}` : ""}, ${a + 1}²${tambah ? `+${tambah}` : ""}, dan seterusnya. Suku berikutnya adalah ${a + 5}²${tambah ? `+${tambah}` : ""} = ${jawab}.`;
  } else if (tipe === 5) {
    const a = randInt(rng, 2, 6) + paket * 8;
    const kali = pick(rng, [2, 3]);
    const tambah = randInt(rng, 1, 4);
    seq = [a];
    for (let k = 1; k < 4; k += 1) seq.push(seq[k - 1] * kali + tambah);
    jawab = seq[3] * kali + tambah;
    bahas = `Aturannya adalah dikalikan ${kali} lalu ditambah ${tambah}. Jadi suku berikutnya adalah ${seq[3]} × ${kali} + ${tambah} = ${jawab}.`;
  } else if (tipe === 6) {
    const a = randInt(rng, 40, 80) + paket * 60;
    const d = randInt(rng, 3, 9);
    seq = [0, 1, 2, 3, 4].map((k) => a - k * d);
    jawab = a - 5 * d;
    bahas = `Setiap suku berkurang ${d}. Jadi suku berikutnya adalah ${seq[4]} − ${d} = ${jawab}.`;
  } else {
    const a = randInt(rng, 2, 10) + paket * 15;
    const b = randInt(rng, 20, 40) + paket * 30;
    const d1 = randInt(rng, 2, 5);
    const d2 = randInt(rng, 2, 5);
    seq = [a, b, a + d1, b + d2, a + 2 * d1];
    jawab = b + 2 * d2;
    bahas = `Deret terdiri atas dua pola berselang-seling: suku ganjil +${d1}, suku genap +${d2}. Suku keenam adalah ${b + d2} + ${d2} = ${jawab}.`;
  }

  return {
    subTopik: "Deret Angka",
    pertanyaan: `Perhatikan deret berikut: ${seq.join(", ")}, .... Bilangan berikutnya adalah ...`,
    jawabAngka: jawab,
    bahas,
  };
}

function buatAritmetika(paket, i, attempt = 0) {
  const rng = mulberry32(5000 + paket * 131 + i * 17 + attempt * 997);
  const tipe = i % 10;

  if (tipe === 0) {
    const H = (randInt(rng, 4, 20) + paket * 21) * 10000;
    const D = pick(rng, [10, 15, 20, 25]);
    const ans = (H * (100 - D)) / 100;
    return {
      subTopik: "Aritmetika",
      pertanyaan: `Sebuah barang memiliki harga Rp${fmt(H)}. Jika barang tersebut mendapat diskon ${D}%, berapa rupiah yang harus dibayar?`,
      jawabAngka: ans,
      format: (v) => `Rp${fmt(v)}`,
      bahas: `Besar diskon = ${D}% × Rp${fmt(H)} = Rp${fmt(H * D / 100)}. Harga bayar = Rp${fmt(H)} − Rp${fmt(H * D / 100)} = Rp${fmt(ans)}.`,
    };
  }
  if (tipe === 1) {
    const T = pick(rng, [2, 3, 4, 5, 6]);
    const v = randInt(rng, 30, 80) + paket * 90;
    const S = T * v;
    return {
      subTopik: "Aritmetika",
      pertanyaan: `Sebuah kendaraan menempuh jarak ${S} km dalam waktu ${T} jam. Berapa kecepatan rata-rata kendaraan tersebut?`,
      jawabAngka: v,
      format: (x) => `${x} km/jam`,
      bahas: `Kecepatan = jarak ÷ waktu = ${S} km ÷ ${T} jam = ${v} km/jam.`,
    };
  }
  if (tipe === 2) {
    const a = randInt(rng, 2, 5);
    const b = randInt(rng, 3, 6);
    const c = randInt(rng, 4, 7);
    const k = randInt(rng, 2, 5) + paket * 4;
    const total = k * (a + b + c);
    const ans = c * k;
    return {
      subTopik: "Aritmetika",
      pertanyaan: `Uang sebesar Rp${fmt(total * 10000)} dibagikan kepada tiga orang dengan perbandingan ${a} : ${b} : ${c}. Berapa bagian orang ketiga?`,
      jawabAngka: ans * 10000,
      format: (x) => `Rp${fmt(x)}`,
      bahas: `Jumlah perbandingan = ${a} + ${b} + ${c} = ${a + b + c}. Satu bagian = Rp${fmt(total * 10000)} ÷ ${a + b + c} = Rp${fmt(k * 10000)}. Bagian orang ketiga = ${c} × Rp${fmt(k * 10000)} = Rp${fmt(ans * 10000)}.`,
    };
  }
  if (tipe === 3) {
    const a = randInt(rng, 2, 4);
    const b = a + randInt(rng, 1, 3);
    const k = randInt(rng, 2, 6) + paket * 5;
    const umurA = a * k;
    const umurB = b * k;
    const selisih = umurB - umurA;
    return {
      subTopik: "Aritmetika",
      pertanyaan: `Perbandingan umur Adi dan Budi adalah ${a} : ${b}. Jika selisih umur mereka ${selisih} tahun, berapa umur Budi?`,
      jawabAngka: umurB,
      format: (x) => `${x} tahun`,
      bahas: `Selisih perbandingan = ${b} − ${a} = ${b - a}. Satu bagian = ${selisih} ÷ ${b - a} = ${k} tahun. Umur Budi = ${b} × ${k} = ${umurB} tahun.`,
    };
  }
  if (tipe === 4) {
    const P = pick(rng, [2, 3, 4, 6]);
    const H = pick(rng, [6, 8, 10, 12]) + paket * 14;
    const hasilKerja = P * H;
    const kandidatQ = [3, 4, 6, 8].filter((x) => hasilKerja % x === 0);
    const Q = pick(rng, kandidatQ);
    const ans = hasilKerja / Q;
    return {
      subTopik: "Aritmetika",
      pertanyaan: `Suatu pekerjaan dapat diselesaikan oleh ${P} orang dalam ${H} hari. Jika dikerjakan oleh ${Q} orang dengan kecepatan kerja yang sama, berapa hari pekerjaan itu selesai?`,
      jawabAngka: ans,
      format: (x) => `${x} hari`,
      bahas: `Total beban kerja = ${P} × ${H} = ${hasilKerja} orang-hari. Waktu yang dibutuhkan ${Q} orang = ${hasilKerja} ÷ ${Q} = ${ans} hari.`,
    };
  }
  if (tipe === 5) {
    const n = pick(rng, [4, 5, 6, 8]);
    const R = 40 + randInt(rng, 0, 4) * 4 + paket * 21;
    const tambahan = randInt(rng, 1, 3);
    const V = R + (n + 1) * tambahan;
    const ans = R + tambahan;
    return {
      subTopik: "Aritmetika",
      pertanyaan: `Nilai rata-rata ${n} siswa adalah ${R}. Setelah ditambah satu siswa baru dengan nilai ${V}, berapa nilai rata-rata seluruh siswa sekarang?`,
      jawabAngka: ans,
      format: (x) => String(x),
      bahas: `Jumlah nilai ${n} siswa = ${n} × ${R} = ${n * R}. Jumlah nilai baru = ${n * R} + ${V} = ${n * R + V}. Rata-rata baru = ${n * R + V} ÷ ${n + 1} = ${ans}.`,
    };
  }
  if (tipe === 6) {
    const total = pick(rng, [200, 250, 300, 400, 500]) + paket * 1000;
    const persen = pick(rng, [10, 15, 20, 25, 30, 40]);
    const ans = (total * persen) / 100;
    return {
      subTopik: "Aritmetika",
      pertanyaan: `Dari ${total} peserta, sebanyak ${persen}% dinyatakan lulus seleksi. Berapa banyak peserta yang lulus?`,
      jawabAngka: ans,
      format: (x) => `${x} orang`,
      bahas: `Peserta lulus = ${persen}% × ${total} = ${persen}/100 × ${total} = ${ans} orang.`,
    };
  }
  if (tipe === 7) {
    const M = (randInt(rng, 4, 20) + paket * 21) * 10000;
    const U = pick(rng, [10, 15, 20, 25]);
    const ans = (M * (100 + U)) / 100;
    return {
      subTopik: "Aritmetika",
      pertanyaan: `Seorang pedagang membeli barang dengan harga Rp${fmt(M)} dan menjualnya dengan keuntungan ${U}%. Berapa harga jual barang tersebut?`,
      jawabAngka: ans,
      format: (x) => `Rp${fmt(x)}`,
      bahas: `Keuntungan = ${U}% × Rp${fmt(M)} = Rp${fmt(M * U / 100)}. Harga jual = Rp${fmt(M)} + Rp${fmt(M * U / 100)} = Rp${fmt(ans)}.`,
    };
  }
  if (tipe === 8) {
    const T = (randInt(rng, 2, 10) + paket * 11) * 1000000;
    const b = pick(rng, [4, 5, 6, 8]);
    const t = pick(rng, [3, 6, 9]);
    const ans = (T * b * t) / 1200;
    return {
      subTopik: "Aritmetika",
      pertanyaan: `Uang sebesar Rp${fmt(T)} ditabung di bank dengan bunga tunggal ${b}% per tahun. Berapa besar bunga setelah ${t} bulan?`,
      jawabAngka: ans,
      format: (x) => `Rp${fmt(x)}`,
      bahas: `Bunga = Rp${fmt(T)} × ${b}% × ${t}/12 = Rp${fmt(ans)}.`,
    };
  }
  const v1 = randInt(rng, 30, 60) + paket * 70;
  const v2 = randInt(rng, 30, 60) + paket * 70;
  const t = randInt(rng, 2, 5);
  const jarak = (v1 + v2) * t;
  return {
    subTopik: "Aritmetika",
    pertanyaan: `Dua kendaraan bergerak saling mendekat dari dua kota yang berjarak ${jarak} km. Kecepatan masing-masing ${v1} km/jam dan ${v2} km/jam. Setelah berapa jam kedua kendaraan berpapasan?`,
    jawabAngka: t,
    format: (x) => `${x} jam`,
    bahas: `Kecepatan relatif = ${v1} + ${v2} = ${v1 + v2} km/jam. Waktu berpapasan = ${jarak} ÷ ${v1 + v2} = ${t} jam.`,
  };
}

const termSets = [
  { a: "mahasiswa", b: "sarjana", c: "lulusan perguruan tinggi" },
  { a: "kucing", b: "mamalia", c: "vertebrata" },
  { a: "mawar", b: "bunga", c: "tumbuhan" },
  { a: "guru", b: "pendidik", c: "profesional" },
  { a: "apel", b: "buah", c: "sumber vitamin" },
  { a: "paus", b: "mamalia", c: "hewan berdarah panas" },
  { a: "melati", b: "tanaman hias", c: "tumbuhan berbunga" },
  { a: "dokter", b: "tenaga kesehatan", c: "profesi bidang kesehatan" },
];

function buatSilogisme(paket, i) {
  const t = i % 5;
  const set = termSets[(paket * 5 + i) % termSets.length];
  const { a, b, c } = set;
  const nama = ["Andi", "Budi", "Citra", "Dewi", "Eko", "Fajar", "Gita", "Hana"][(paket + i) % 8];

  if (t === 0) {
    return {
      subTopik: "Silogisme",
      pertanyaan: `Semua ${a} adalah ${b}. Semua ${b} adalah ${c}. Kesimpulan yang paling tepat adalah ...`,
      benar: `Semua ${a} adalah ${c}`,
      salah: [`Semua ${c} adalah ${a}`, `Tidak ada ${a} yang ${c}`, `Sebagian ${a} bukan ${c}`, `Semua ${b} adalah ${a}`],
      bahas: `Dari premis "semua ${a} adalah ${b}" dan "semua ${b} adalah ${c}", secara logis berlaku silogisme: semua ${a} adalah ${c}.`,
    };
  }
  if (t === 1) {
    return {
      subTopik: "Silogisme",
      pertanyaan: `Semua ${a} adalah ${b}. ${nama} adalah ${a}. Kesimpulan yang paling tepat adalah ...`,
      benar: `${nama} adalah ${b}`,
      salah: [`${nama} bukan ${b}`, `Semua ${b} adalah ${nama}`, `Sebagian ${nama} bukan ${a}`, `Semua ${a} bukan ${b}`],
      bahas: `Karena ${nama} termasuk ${a} dan semua ${a} adalah ${b}, maka ${nama} pasti adalah ${b}.`,
    };
  }
  if (t === 2) {
    const p = ["hujan turun", "lampu lalu lintas menyala merah", "mesin rusak", "suhu ruangan tinggi"][(paket + i) % 4];
    const q = ["jalan basah", "kendaraan berhenti", "pekerjaan tertunda", "pendingin bekerja keras"][(paket + i) % 4];
    return {
      subTopik: "Silogisme",
      pertanyaan: `Jika ${p} maka ${q}. Saat ini ${p} terjadi. Kesimpulan yang paling tepat adalah ...`,
      benar: `${q}`,
      salah: [`${q} tidak terjadi`, `Jika ${q} maka ${p}`, `${p} tidak terjadi`, `Tidak dapat disimpulkan`],
      bahas: `Modus ponens: jika ${p} maka ${q}, dan ${p} benar, maka ${q} pasti terjadi.`,
    };
  }
  if (t === 3) {
    const p = ["hujan turun", "lampu lalu lintas menyala merah", "mesin rusak", "suhu ruangan tinggi"][(paket + i) % 4];
    const q = ["jalan basah", "kendaraan berhenti", "pekerjaan tertunda", "pendingin bekerja keras"][(paket + i) % 4];
    return {
      subTopik: "Silogisme",
      pertanyaan: `Jika ${p} maka ${q}. Ternyata ${q} tidak terjadi. Kesimpulan yang paling tepat adalah ...`,
      benar: `${p} tidak terjadi`,
      salah: [`${p} terjadi`, `${q} terjadi`, `Jika ${p} tidak terjadi maka ${q} tidak terjadi`, `Tidak dapat disimpulkan`],
      bahas: `Modus tollens: jika ${p} maka ${q}, dan ${q} tidak terjadi, maka ${p} tidak terjadi.`,
    };
  }
  const d = ["berkaki empat", "bersayap", "berdaun lebar", "berkulit tebal"][(paket + i) % 4];
  return {
    subTopik: "Silogisme",
    pertanyaan: `Semua ${a} adalah ${b}. Tidak ada ${b} yang ${d}. Kesimpulan yang paling tepat adalah ...`,
    benar: `Tidak ada ${a} yang ${d}`,
    salah: [`Semua ${a} adalah ${d}`, `Sebagian ${a} adalah ${d}`, `Semua ${d} adalah ${a}`, `Ada ${a} yang ${d}`],
    bahas: `Karena semua ${a} adalah ${b} dan tidak ada ${b} yang ${d}, maka tidak mungkin ada ${a} yang ${d}.`,
  };
}

const analogiBank = [
  ["DOKTER : STETOSKOP", "PETANI : CANGKUL", ["PETANI : PADI", "CANGKUL : PETANI", "SAWAH : PETANI", "PETANI : PANEN"], "Dokter menggunakan stetoskop sebagai alat kerja; petani menggunakan cangkul sebagai alat kerja."],
  ["GURU : MENGAJAR", "PENULIS : MENULIS", ["PENULIS : BUKU", "BUKU : MEMBACA", "PEMBACA : MENULIS", "GURU : SEKOLAH"], "Guru memiliki tugas utama mengajar; penulis memiliki tugas utama menulis."],
  ["API : PANAS", "ES : DINGIN", ["ES : AIR", "DINGIN : PANAS", "API : ASAP", "ES : MANIS"], "Api bersifat panas; es bersifat dingin. Hubungannya adalah benda dan sifat yang melekat."],
  ["BUKU : HALAMAN", "RUMAH : KAMAR", ["PINTU : KAMAR", "BUKU : PENULIS", "HALAMAN : KERTAS", "RUMAH : JALAN"], "Halaman adalah bagian penyusun buku; kamar adalah bagian penyusun rumah."],
  ["MATA : MELIHAT", "TELINGA : MENDENGAR", ["TELINGA : KEPALA", "MATA : KACA MATA", "MENDENGAR : BERBICARA", "MATA : KEPALA"], "Mata berfungsi untuk melihat; telinga berfungsi untuk mendengar."],
  ["BENANG : KAIN", "KAYU : MEJA", ["KAYU : HUTAN", "MEJA : KURSI", "KAIN : PENGGARIS", "BENANG : JARUM"], "Benang adalah bahan dasar kain; kayu adalah bahan dasar meja."],
  ["SINGA : KARNIVORA", "SAPI : HERBIVORA", ["SAPI : SUSU", "KARNIVORA : HERBIVORA", "SINGA : HUTAN", "SAPI : PEDAGANG"], "Singa adalah hewan pemakan daging (karnivora); sapi adalah hewan pemakan tumbuhan (herbivora)."],
  ["PENA : MENULIS", "PISAU : MEMOTONG", ["PISAU : TAJAM", "MEMOTONG : MEMASAK", "PENA : KERTAS", "PISAU : DAPUR"], "Pena adalah alat untuk menulis; pisau adalah alat untuk memotong."],
  ["AIR : HAUS", "MAKANAN : LAPAR", ["MAKANAN : ENAK", "LAPAR : KENYANG", "AIR : MINUM", "HAUS : DAHAGA"], "Air dibutuhkan untuk menghilangkan haus; makanan dibutuhkan untuk menghilangkan lapar."],
  ["KECIL : BESAR", "RENDAH : TINGGI", ["TINGGI : BESAR", "RENDAH : KECIL", "BESAR : RAKSASA", "KECIL : MUNGIL"], "Kecil dan besar adalah pasangan antonim; rendah dan tinggi juga pasangan antonim."],
  ["PAGI : SIANG", "SENJA : MALAM", ["PAGI : SARAPAN", "SIANG : TERIK", "MALAM : TIDUR", "MALAM : BULAN"], "Pagi diikuti siang; senja diikuti malam. Hubungannya adalah urutan waktu yang berurutan."],
  ["LEBAH : MADU", "AYAM : TELUR", ["AYAM : KANDANG", "MADU : MANIS", "LEBAH : SARANG", "TELUR : KUNING"], "Lebah menghasilkan madu; ayam menghasilkan telur."],
  ["KAPTEN : KAPAL", "PILOT : PESAWAT", ["PILOT : BANDARA", "KAPAL : PELABUHAN", "PESAWAT : SAYAP", "KAPTEN : PELABUHAN"], "Kapten mengemudikan kapal; pilot mengemudikan pesawat."],
  ["PUSTAKAWAN : PERPUSTAKAAN", "KASIR : TOKO", ["KASIR : UANG", "TOKO : PEMBELI", "PERPUSTAKAAN : BUKU", "PUSTAKAWAN : BUKU"], "Pustakawan bekerja di perpustakaan; kasir bekerja di toko."],
  ["PETUNJUK ARAH : KOMPAS", "WAKTU : JAM", ["JAM : DETIK", "WAKTU : PANJANG", "KOMPAS : PETA", "JAM : DINDING"], "Kompas adalah alat penunjuk arah; jam adalah alat penunjuk waktu."],
  ["HUJAN : MENDUNG", "PANAS : TERIK", ["TERIK : MATAHARI", "HUJAN : BANJIR", "MENDUNG : AWAN", "PANAS : API"], "Hujan didahului/berkaitan dengan mendung; panas berkaitan dengan terik."],
  ["BUNGA : VAS", "AIR : GELAS", ["GELAS : MINUM", "AIR : SUMUR", "VAS : KACA", "BUNGA : TAMAN"], "Bunga ditempatkan di vas; air ditempatkan di gelas."],
  ["SEPATU : KAKI", "TOPI : KEPALA", ["TOPI : KAKI", "KAKI : BERJALAN", "KEPALA : RAMBUT", "SEPATU : TALI"], "Sepatu dikenakan di kaki; topi dikenakan di kepala."],
  ["TIDUR : LELAP", "MAKAN : KENYANG", ["MAKAN : NASI", "TIDUR : KASUR", "KENYANG : LAPAR", "LELAP : MIMPI"], "Tidur yang cukup membuat lelap; makan yang cukup membuat kenyang."],
  ["PELUKIS : KANVAS", "PENULIS : KERTAS", ["KERTAS : PENA", "KANVAS : CAT", "PENULIS : BUKU", "PELUKIS : KUAS"], "Pelukis berkarya di atas kanvas; penulis berkarya di atas kertas."],
];

function buatAnalogi(paket, i) {
  const idx = paket * 5 + i;
  const [pasangan, benar, salah, bahas] = analogiBank[idx];
  return {
    subTopik: "Analogi Verbal",
    pertanyaan: `${pasangan} = ...`,
    benar,
    salah: salah.filter((s) => !s.includes("? bukan")),
    bahas,
  };
}

const penalaranTemplates = [
  (p, i) => {
    const orang = ["Andi", "Budi", "Citra", "Dewi"][(p + i) % 4];
    const kelompok = ["pegawai yang rajin", "mahasiswa berprestasi", "peserta yang hadir", "anggota yang aktif"][(p + i) % 4];
    const hadiah = ["mendapat penghargaan", "mendapat beasiswa", "mendapat sertifikat", "mendapat apresiasi"][(p + i) % 4];
    return {
      pertanyaan: `Semua ${kelompok} ${hadiah}. ${orang} tidak ${hadiah}. Kesimpulan yang paling tepat adalah ...`,
      benar: `${orang} bukan ${kelompok}`,
      salah: [`${orang} adalah ${kelompok}`, `Semua ${kelompok} bukan ${orang}`, `${orang} tetap ${hadiah}`, `Tidak dapat disimpulkan`],
      bahas: `Jika semua ${kelompok} ${hadiah}, dan ${orang} tidak ${hadiah}, maka ${orang} pasti bukan ${kelompok} (modus tollens).`,
    };
  },
  (p, i) => {
    const p1 = ["hujan turun", "lampu menyala merah", "pintu terkunci", "listrik padam"][(p + i) % 4];
    const q1 = ["jalan basah", "kendaraan berhenti", "ruangan tidak dapat dibuka", "mesin tidak berfungsi"][(p + i) % 4];
    return {
      pertanyaan: `Jika ${p1} maka ${q1}. Ternyata ${q1} terjadi. Kesimpulan yang paling tepat adalah ...`,
      benar: "Tidak dapat disimpulkan",
      salah: [`${p1} pasti terjadi`, `${p1} pasti tidak terjadi`, `${q1} pasti tidak terjadi`, `Jika ${q1} maka ${p1}`],
      bahas: `Dari "jika ${p1} maka ${q1}" dan "${q1} terjadi", kita tidak dapat memastikan apakah ${p1} terjadi atau tidak. Ini adalah kesalahan berpikir mengiyakan akibat.`,
    };
  },
  (p, i) => {
    const kelompok = ["siswa", "pegawai", "anggota", "peserta"][(p + i) % 4];
    const larangan = ["membawa telepon genggam", "merokok di area kerja", "menggunakan seragam bebas", "meninggalkan lokasi tanpa izin"][(p + i) % 4];
    const orang = ["Andi", "Budi", "Citra", "Dewi"][(p + i) % 4];
    return {
      pertanyaan: `Tidak ada ${kelompok} yang boleh ${larangan}. ${orang} ${larangan}. Kesimpulan yang paling tepat adalah ...`,
      benar: `${orang} bukan ${kelompok}`,
      salah: [`${orang} adalah ${kelompok}`, `Semua ${kelompok} ${larangan}`, `${orang} boleh ${larangan}`, `Tidak dapat disimpulkan`],
      bahas: `Karena tidak ada ${kelompok} yang boleh ${larangan} dan ${orang} ${larangan}, maka ${orang} tidak termasuk ${kelompok}.`,
    };
  },
  (p, i) => {
    const a = ["dokter", "guru", "petani", "nelayan"][(p + i) % 4];
    const b = ["tenaga kesehatan", "pendidik", "penghasil pangan", "pekerja maritim"][(p + i) % 4];
    const nama = ["Rina", "Sari", "Dewi", "Nina"][(p + i) % 4];
    return {
      pertanyaan: `Semua ${a} adalah ${b}. Sebagian ${b} adalah perempuan. ${nama} adalah ${a}. Kesimpulan yang paling tepat adalah ...`,
      benar: `${nama} adalah ${b}`,
      salah: [`${nama} pasti perempuan`, `${nama} bukan ${b}`, `Semua ${b} adalah ${nama}`, `Sebagian ${a} bukan ${b}`],
      bahas: `Karena ${nama} adalah ${a} dan semua ${a} adalah ${b}, maka ${nama} pasti ${b}. Status gender ${nama} tidak dapat disimpulkan.`,
    };
  },
];

function buatPenalaran(paket, i) {
  const tpl = penalaranTemplates[i % 4];
  const hasil = tpl(paket, i);
  return { subTopik: "Penalaran Verbal", ...hasil };
}

const arah = ["utara", "timur", "selatan", "barat"];

const hitungSpasial = { rotasi: 0, kubus: 0, simetri: 0 };

function buatSpasial(paket, i) {
  const tipe = (paket * 3 + i) % 4;
  if (tipe === 0) {
    const n = hitungSpasial.rotasi++;
    const mulai = arah[n % 4];
    const putar = [90, 180, 270][Math.floor(n / 4) % 3];
    const searah = n % 2 === 0;
    const idx = arah.indexOf(mulai);
    const langkah = putar / 90;
    const akhir = arah[(idx + (searah ? langkah : -langkah) + 4) % 4];
    return {
      subTopik: "Spasial",
      pertanyaan: `Seseorang menghadap ke arah ${mulai}, lalu berputar ${putar}° ${searah ? "searah" : "berlawanan arah"} jarum jam. Sekarang ia menghadap ke arah ...`,
      benar: akhir,
      salah: [...arah.filter((x) => x !== akhir), "tenggara"],
      bahas: `Berputar ${putar}° sama dengan ${langkah} kali putaran 90° ke ${searah ? "kanan (searah jarum jam)" : "kiri (berlawanan jarum jam)"}. Dari arah ${mulai}, posisi akhirnya menghadap ke ${akhir}.`,
    };
  }
  if (tipe === 1) {
    const data = [
      ["rusuk", "12", ["6", "8", "10", "16"], "Kubus memiliki 12 rusuk yang sama panjang."],
      ["sisi", "6", ["4", "8", "10", "12"], "Kubus memiliki 6 sisi berbentuk persegi yang kongruen."],
      ["titik sudut", "8", ["4", "6", "10", "12"], "Kubus memiliki 8 titik sudut."],
      ["diagonal sisi", "12", ["4", "6", "8", "16"], "Kubus memiliki 12 diagonal sisi (diagonal bidang) yang sama panjang."],
    ][hitungSpasial.kubus++ % 4];
    return {
      subTopik: "Spasial",
      pertanyaan: `Sebuah kubus memiliki ... ${data[0]}.`,
      benar: data[1],
      salah: data[2],
      bahas: data[3],
    };
  }
  const bangun = [
    ["persegi", "4", ["2", "3", "5", "6"], "Persegi memiliki 4 simetri lipat."],
    ["segitiga sama sisi", "3", ["1", "2", "4", "6"], "Segitiga sama sisi memiliki 3 simetri lipat."],
    ["persegi panjang", "2", ["1", "3", "4", "6"], "Persegi panjang memiliki 2 simetri lipat."],
    ["segi enam beraturan", "6", ["1", "2", "3", "4"], "Segi enam beraturan memiliki 6 simetri lipat."],
    ["belah ketupat", "2", ["1", "3", "4", "6"], "Belah ketupat memiliki 2 simetri lipat."],
    ["segitiga sama kaki", "1", ["2", "3", "4", "6"], "Segitiga sama kaki memiliki 1 simetri lipat."],
  ][hitungSpasial.simetri++ % 6];
  return {
    subTopik: "Spasial",
    pertanyaan: `Bangun datar ${bangun[0]} memiliki ... simetri lipat.`,
    benar: bangun[1],
    salah: bangun[2],
    bahas: bangun[3],
  };
}

function soalTiuUntukPaket(paket, attempt = 0) {
  const hasil = [];
  const deret = [];
  for (let i = 0; i < 8; i += 1) deret.push(buatDeret(paket, i, attempt));
  const arit = [];
  for (let i = 0; i < 10; i += 1) arit.push(buatAritmetika(paket, i, attempt));
  const silo = [];
  for (let i = 0; i < 5; i += 1) silo.push(buatSilogisme(paket, i));
  const analogi = [];
  for (let i = 0; i < 5; i += 1) analogi.push(buatAnalogi(paket, i));
  const penalaran = [];
  for (let i = 0; i < 4; i += 1) penalaran.push(buatPenalaran(paket, i));
  const spasial = [];
  for (let i = 0; i < 3; i += 1) spasial.push(buatSpasial(paket, i));
  hasil.push(...deret, ...arit, ...silo, ...analogi, ...penalaran, ...spasial);
  return hasil;
}

// =====================================================================
// TKP
// =====================================================================

const isian = {
  instansi: ["kantor pelayanan publik", "dinas kependudukan", "kantor kecamatan", "puskesmas", "perpustakaan daerah", "kantor imigrasi", "dinas sosial"],
  warga: ["lansia", "ibu hamil", "penyandang disabilitas", "pelajar", "pedagang kecil", "petani", "pekerja harian"],
  kebutuhan: ["mengurus administrasi kependudukan", "mengajukan bantuan sosial", "membuat surat izin usaha", "memperoleh layanan kesehatan", "mendaftar layanan pendidikan", "mengurus dokumen perjalanan", "meminta informasi program bantuan"],
  rekan: ["Rina", "Budi", "Sari", "Andi", "Dewi", "Fajar", "Nina"],
  atasan: ["kepala kantor", "atasan langsung", "kepala bidang", "koordinator tim", "kepala dinas", "supervisor", "kepala unit"],
  tugas: ["menyusun laporan kegiatan", "mengelola arsip dokumen", "melayani warga di loket", "mengolah data survei", "menyiapkan presentasi", "memeriksa berkas permohonan", "mengatur jadwal kegiatan"],
  waktu: ["akhir pekan", "jam istirahat", "hari libur nasional", "malam hari", "pagi hari sebelum jam kerja", "saat rapat berlangsung", "setelah jam kerja"],
  acara: ["kegiatan sosial di lingkungan", "pertemuan warga", "pelatihan keterampilan", "kerja bakti", "lomba kebersihan", "bakti sosial", "musyawarah desa"],
  masalah: ["sistem antrean daring mengalami gangguan", "berkas yang diminta belum lengkap", "terjadi kesalahpahaman antarwarga", "anggaran kegiatan terbatas", "jadwal kegiatan bentrok", "data yang tersedia belum akurat", "sarana kerja rusak"],
  teknologi: ["media sosial resmi instansi", "aplikasi pelayanan daring", "grup percakapan tim", "situs web instansi", "aplikasi pengolah data", "platform rapat daring", "sistem informasi internal"],
};

function isi(teks, v) {
  return teks.replace(/\{(\w+)\}/g, (_, k) => {
    const arr = isian[k];
    if (!arr) throw new Error(`Placeholder tidak dikenal: ${k}`);
    return arr[(v + k.length) % arr.length];
  });
}

const tkpTemplates = {
  "Pelayanan Publik": [
    {
      teks: "Anda bertugas di {instansi}. Seorang {warga} datang untuk {kebutuhan}, tetapi loket sedang ramai dan {warga} tampak kebingungan.",
      opsi: [
        { teks: "Menyapa {warga}, menjelaskan alur layanan dengan sabar, dan membantu mengarahkan ke petugas yang tepat.", skor: 5 },
        { teks: "Memberikan nomor antrean dan menjelaskan alur layanan secara singkat kepada {warga}.", skor: 4 },
        { teks: "Meminta {warga} menunggu sampai antrean selesai tanpa penjelasan tambahan.", skor: 3 },
        { teks: "Menyarankan {warga} datang kembali pada hari lain karena loket sedang ramai.", skor: 2 },
        { teks: "Mengabaikan {warga} karena sedang sibuk melayani antrean lain.", skor: 1 },
      ],
      alasan: "petugas pelayanan publik dituntut proaktif, ramah, dan memastikan warga memperoleh informasi yang jelas.",
    },
    {
      teks: "Seorang {warga} menyampaikan keluhan tentang layanan {instansi} yang dianggap lambat. Ia tampak kesal dan berbicara dengan nada tinggi.",
      opsi: [
        { teks: "Mendengarkan keluhan dengan tenang, meminta maaf atas ketidaknyamanan, mencatat masalahnya, dan menyampaikan tindak lanjut yang jelas.", skor: 5 },
        { teks: "Mendengarkan keluhan, mencatatnya, lalu melaporkan kepada {atasan} untuk ditindaklanjuti.", skor: 4 },
        { teks: "Menjelaskan bahwa prosedur memang seperti itu dan meminta {warga} bersabar.", skor: 3 },
        { teks: "Mengalihkan {warga} ke petugas lain agar tidak menimbulkan keributan.", skor: 2 },
        { teks: "Membalas dengan nada tinggi agar {warga} menghormati petugas.", skor: 1 },
      ],
      alasan: "menghadapi keluhan memerlukan sikap tenang, empati, pencatatan masalah, dan kepastian tindak lanjut.",
    },
    {
      teks: "Di {instansi}, {warga} meminta bantuan untuk {kebutuhan}, tetapi persyaratan yang dibawa belum lengkap. {warga} memohon agar tetap diproses hari itu juga.",
      opsi: [
        { teks: "Menjelaskan persyaratan yang belum lengkap dengan jelas, menawarkan solusi agar {warga} dapat melengkapinya, dan memastikan proses berlanjut setelah lengkap.", skor: 5 },
        { teks: "Memberikan daftar kekurangan berkas secara tertulis dan meminta {warga} melengkapinya besok.", skor: 4 },
        { teks: "Memproses sebagian berkas sambil menunggu kekurangan dilengkapi.", skor: 3 },
        { teks: "Menolak permohonan tanpa menjelaskan kekurangan yang perlu dilengkapi.", skor: 2 },
        { teks: "Meminta {warga} mengurus sendiri tanpa memberikan panduan.", skor: 1 },
      ],
      alasan: "petugas harus menjelaskan kekurangan berkas secara jelas dan memberi solusi tanpa melanggar prosedur.",
    },
  ],
  "Jejaring Kerja": [
    {
      teks: "Kantor Anda bekerja sama dengan instansi lain untuk {tugas}. Anda diminta menghubungi mitra kerja, tetapi belum ada kontak yang jelas.",
      opsi: [
        { teks: "Mencari kontak resmi mitra kerja melalui saluran yang dapat dipercaya, memperkenalkan diri dan tujuan kerja sama dengan jelas, lalu mencatat hasil komunikasi.", skor: 5 },
        { teks: "Meminta bantuan {atasan} untuk memberikan kontak mitra kerja sebelum menghubungi.", skor: 4 },
        { teks: "Menunggu mitra menghubungi lebih dahulu karena belum ada kontak resmi.", skor: 3 },
        { teks: "Menghubungi akun pribadi pejabat mitra yang ditemukan di media sosial tanpa verifikasi.", skor: 2 },
        { teks: "Menganggap kerja sama gagal karena kontak belum tersedia.", skor: 1 },
      ],
      alasan: "membangun jejaring kerja memerlukan inisiatif mencari kontak resmi dan komunikasi yang profesional.",
    },
    {
      teks: "Anda diundang dalam pertemuan lintas lembaga untuk {tugas}. Dalam diskusi, Anda melihat peluang kerja sama yang belum dibahas.",
      opsi: [
        { teks: "Menyampaikan ide kerja sama secara sopan, menjelaskan manfaat bagi kedua pihak, dan menawarkan tindak lanjut yang konkret.", skor: 5 },
        { teks: "Mencatat ide tersebut dan menyampaikannya kepada {atasan} setelah pertemuan selesai.", skor: 4 },
        { teks: "Menunggu peserta lain membahasnya terlebih dahulu agar tidak terkesan mendominasi.", skor: 3 },
        { teks: "Menyampaikan ide secara singkat tanpa menjelaskan manfaatnya.", skor: 2 },
        { teks: "Diam saja karena bukan bagian dari tugas utama Anda.", skor: 1 },
      ],
      alasan: "jejaring kerja yang baik menuntut keberanian menyampaikan peluang secara sopan dan berorientasi tindak lanjut.",
    },
    {
      teks: "Mitra kerja dari lembaga lain meminta data untuk {tugas} dengan tenggat {waktu}. Anda sibuk dengan pekerjaan lain.",
      opsi: [
        { teks: "Menyampaikan kesediaan membantu, mengatur waktu yang realistis, dan mengirim data yang dapat dibagikan sesuai ketentuan.", skor: 5 },
        { teks: "Mengirim data yang diminta dengan cepat meskipun harus menunda pekerjaan lain sebentar.", skor: 4 },
        { teks: "Meminta mitra menunggu sampai pekerjaan Anda selesai tanpa kepastian waktu.", skor: 3 },
        { teks: "Menolak permintaan karena tidak ada surat resmi.", skor: 2 },
        { teks: "Tidak merespons permintaan mitra tersebut.", skor: 1 },
      ],
      alasan: "respons terhadap mitra kerja harus tetap komunikatif, realistis, dan memperhatikan ketentuan berbagi data.",
    },
  ],
  "Sosial Budaya": [
    {
      teks: "Di lingkungan kerja Anda terdapat rekan dari latar belakang suku dan agama yang berbeda. Akan diadakan {acara}.",
      opsi: [
        { teks: "Mengajak semua rekan berpartisipasi, menghormati kebiasaan masing-masing, dan memastikan kegiatan tidak menyinggung kelompok tertentu.", skor: 5 },
        { teks: "Mengikuti kegiatan sesuai panitia dan mengajak rekan yang berdekatan untuk hadir.", skor: 4 },
        { teks: "Hadir dalam kegiatan tetapi hanya bergaul dengan kelompok yang sama.", skor: 3 },
        { teks: "Mengikuti kegiatan hanya jika diwajibkan oleh {atasan}.", skor: 2 },
        { teks: "Menganggap kegiatan {acara} tidak penting karena berbeda dengan kebiasaan Anda.", skor: 1 },
      ],
      alasan: "keberagaman sosial budaya perlu dikelola dengan melibatkan semua pihak secara inklusif dan saling menghormati.",
    },
    {
      teks: "Anda mendengar {rekan} menyinggung kebiasaan budaya kelompok lain dengan nada merendahkan di ruang kerja.",
      opsi: [
        { teks: "Menegur {rekan} secara sopan dan pribadi, menjelaskan bahwa candaan tersebut dapat melukai perasaan orang lain, dan mengingatkan pentingnya saling menghormati.", skor: 5 },
        { teks: "Mengingatkan {rekan} agar berhati-hati berbicara di depan rekan lain.", skor: 4 },
        { teks: "Mendiamkan pembicaraan tersebut agar tidak memperkeruh suasana.", skor: 3 },
        { teks: "Mengalihkan topik pembicaraan tanpa menyinggung masalahnya.", skor: 2 },
        { teks: "Ikut tertawa agar {rekan} tidak merasa canggung.", skor: 1 },
      ],
      alasan: "menegur secara sopan dan pribadi merupakan cara efektif mencegah perilaku yang merendahkan kelompok lain.",
    },
    {
      teks: "Kantor Anda mengadakan {acara} yang melibatkan warga dengan latar belakang berbeda. Beberapa warga khawatir kegiatannya tidak sesuai adat mereka.",
      opsi: [
        { teks: "Mengajak tokoh masyarakat setempat berdiskusi, menyesuaikan pelaksanaan kegiatan agar menghormati adat setempat, dan memastikan semua kelompok merasa dilibatkan.", skor: 5 },
        { teks: "Menjelaskan bahwa kegiatan bersifat umum dan meminta warga tetap hadir.", skor: 4 },
        { teks: "Melanjutkan rencana kegiatan sesuai jadwal karena sudah disepakati panitia.", skor: 3 },
        { teks: "Menyerahkan masalah tersebut kepada {atasan} untuk diputuskan.", skor: 2 },
        { teks: "Membatalkan kegiatan karena dianggap terlalu rumit.", skor: 1 },
      ],
      alasan: "kegiatan yang melibatkan masyarakat majemuk perlu berdialog dengan tokoh setempat agar menghormati adat dan melibatkan semua kelompok.",
    },
  ],
  "Teknologi Informasi dan Komunikasi": [
    {
      teks: "Anda ditugaskan mengelola informasi kegiatan {instansi} melalui {teknologi}. Anda belum terlalu mahir menggunakan platform tersebut.",
      opsi: [
        { teks: "Mempelajari fitur platform melalui panduan atau pelatihan singkat, mencoba terlebih dahulu, lalu meminta masukan {rekan} sebelum mempublikasikan informasi.", skor: 5 },
        { teks: "Mempelajari panduan penggunaan platform lalu langsung mempublikasikan informasi sesuai kebutuhan.", skor: 4 },
        { teks: "Meminta {rekan} mengerjakan publikasi karena Anda kurang menguasainya.", skor: 3 },
        { teks: "Menggunakan platform seadanya tanpa mempelajari fitur yang tersedia.", skor: 2 },
        { teks: "Menolak tugas karena tidak menguasai teknologi tersebut.", skor: 1 },
      ],
      alasan: "penguasaan teknologi informasi menuntut kemauan belajar, mencoba, dan meminta masukan sebelum publikasi.",
    },
    {
      teks: "Saat rapat daring dengan mitra, koneksi internet Anda tiba-tiba terputus ketika Anda sedang menyampaikan hasil {tugas}.",
      opsi: [
        { teks: "Segera menyambung kembali, memberi tahu peserta bahwa koneksi sempat terputus, melanjutkan penjelasan dari poin terakhir, dan memastikan peserta memahami.", skor: 5 },
        { teks: "Menyambung kembali lalu melanjutkan penjelasan tanpa banyak menjelaskan gangguan yang terjadi.", skor: 4 },
        { teks: "Mengirim materi presentasi melalui {teknologi} agar peserta dapat membacanya sendiri.", skor: 3 },
        { teks: "Menunggu panitia rapat menghubungi Anda kembali.", skor: 2 },
        { teks: "Meninggalkan rapat karena koneksi tidak stabil.", skor: 1 },
      ],
      alasan: "gangguan teknis saat rapat daring perlu segera diatasi dengan komunikasi yang jelas dan kelanjutan pembahasan.",
    },
    {
      teks: "Anda menemukan data warga yang seharusnya dirahasiakan tersimpan di {teknologi} yang dapat diakses banyak orang.",
      opsi: [
        { teks: "Segera melaporkan temuan kepada {atasan}, memindahkan data ke penyimpanan yang aman dan terbatas, serta memastikan hak akses diperbaiki.", skor: 5 },
        { teks: "Memindahkan data ke folder yang lebih aman lalu memberi tahu {atasan}.", skor: 4 },
        { teks: "Mengingatkan rekan pengguna folder agar tidak menyebarkan data tersebut.", skor: 3 },
        { teks: "Membiarkan karena bukan data milik Anda sendiri.", skor: 2 },
        { teks: "Membagikan tautan folder kepada rekan kerja lain untuk berjaga-jaga.", skor: 1 },
      ],
      alasan: "perlindungan data pribadi menuntut tindakan cepat mengamankan data, memperbaiki hak akses, dan melapor kepada atasan.",
    },
  ],
  Profesionalisme: [
    {
      teks: "Anda diberi {tugas} dengan tenggat {waktu}, tetapi ada pekerjaan lain yang juga harus diselesaikan.",
      opsi: [
        { teks: "Menyusun prioritas berdasarkan urgensi dan tenggat, mengomunikasikan rencana kerja kepada {atasan}, lalu menyelesaikan tugas secara bertahap sesuai target.", skor: 5 },
        { teks: "Mengerjakan tugas yang paling dekat tenggatnya terlebih dahulu dan memberi tahu {atasan} bila ada risiko keterlambatan.", skor: 4 },
        { teks: "Mengerjakan keduanya bersamaan meskipun kualitas berisiko menurun.", skor: 3 },
        { teks: "Meminta perpanjangan waktu tanpa menyusun rencana penyelesaian.", skor: 2 },
        { teks: "Mengerjakan tugas lain lebih dahulu dan mengabaikan {tugas} sampai diingatkan.", skor: 1 },
      ],
      alasan: "profesionalisme ditunjukkan dengan menyusun prioritas, mengomunikasikan rencana, dan menyelesaikan tugas sesuai target.",
    },
    {
      teks: "Anda melakukan kesalahan dalam {tugas} yang berdampak pada pekerjaan {rekan}.",
      opsi: [
        { teks: "Mengakui kesalahan kepada {rekan} dan {atasan}, segera memperbaiki dampaknya, lalu mengambil langkah agar tidak terulang.", skor: 5 },
        { teks: "Segera memperbaiki kesalahan dan memberi tahu {rekan} yang terdampak.", skor: 4 },
        { teks: "Memperbaiki kesalahan tanpa memberi tahu siapa pun agar tidak menimbulkan masalah.", skor: 3 },
        { teks: "Menunggu sampai ada yang menyadari kesalahan tersebut.", skor: 2 },
        { teks: "Menyalahkan data yang diberikan {rekan} agar tidak disalahkan.", skor: 1 },
      ],
      alasan: "sikap profesional adalah berani mengakui kesalahan, memperbaiki dampaknya, dan mencegah terulang.",
    },
    {
      teks: "Anda diminta {atasan} mengikuti pelatihan tambahan di luar jam kerja untuk meningkatkan kemampuan {tugas}.",
      opsi: [
        { teks: "Menyetujui pelatihan, mengatur waktu dengan baik, dan langsung menerapkan hasil pelatihan dalam pekerjaan.", skor: 5 },
        { teks: "Mengikuti pelatihan sesuai jadwal dan mencatat materi penting untuk dipelajari kembali.", skor: 4 },
        { teks: "Mengikuti pelatihan hanya jika tidak mengganggu kegiatan pribadi.", skor: 3 },
        { teks: "Meminta orang lain menggantikan karena di luar jam kerja.", skor: 2 },
        { teks: "Menolak karena merasa kemampuan sudah cukup.", skor: 1 },
      ],
      alasan: "pengembangan kompetensi diri merupakan bagian profesionalisme dan hasilnya perlu diterapkan dalam pekerjaan.",
    },
  ],
  Integritas: [
    {
      teks: "Seorang {warga} memberikan amplop kepada Anda agar permohonannya diproses lebih cepat di {instansi}.",
      opsi: [
        { teks: "Menolak dengan sopan, menjelaskan bahwa layanan diproses sesuai prosedur tanpa biaya tambahan, dan mencatat kejadian serta melaporkannya kepada {atasan}.", skor: 5 },
        { teks: "Menolak pemberian tersebut dengan sopan dan tetap memproses permohonan sesuai urutan.", skor: 4 },
        { teks: "Menolak pemberian tersebut tetapi tidak melaporkannya kepada siapa pun.", skor: 3 },
        { teks: "Menerima pemberian tersebut karena warga memberikannya dengan sukarela.", skor: 2 },
        { teks: "Menerima pemberian tersebut dan memproses permohonan lebih cepat.", skor: 1 },
      ],
      alasan: "integritas pejabat layanan publik berarti menolak gratifikasi, tetap melayani sesuai prosedur, dan melaporkan kejadian.",
    },
    {
      teks: "Anda menemukan kelebihan uang kembalian saat membeli perlengkapan kantor di toko rekanan pada {waktu}.",
      opsi: [
        { teks: "Mengembalikan kelebihan uang tersebut kepada penjual dan melaporkan transaksi yang benar kepada bagian keuangan.", skor: 5 },
        { teks: "Mengembalikan kelebihan uang kepada penjual dan mencatatnya dalam bukti pembelian.", skor: 4 },
        { teks: "Menyimpan kelebihan uang sementara untuk ditanyakan kepada {atasan} besok.", skor: 3 },
        { teks: "Menggunakan kelebihan uang untuk membeli perlengkapan tambahan tanpa melapor.", skor: 2 },
        { teks: "Membiarkan kelebihan uang tersebut karena kesalahan penjual.", skor: 1 },
      ],
      alasan: "kejujuran dan akuntabilitas mengharuskan kelebihan uang dikembalikan serta transaksi dilaporkan dengan benar.",
    },
    {
      teks: "Rekan meminta Anda memalsukan tanda tangan kehadiran karena ia datang terlambat pada {waktu}.",
      opsi: [
        { teks: "Menolak permintaan tersebut dengan tegas, menjelaskan bahwa tindakan itu melanggar aturan, dan menyarankan {rekan} melapor kepada {atasan} sesuai prosedur.", skor: 5 },
        { teks: "Menolak permintaan tersebut dan mengingatkan {rekan} agar mencatat kehadiran sesuai kenyataan.", skor: 4 },
        { teks: "Menolak dengan alasan tidak berwenang tanpa menjelaskan lebih lanjut.", skor: 3 },
        { teks: "Membantu asal tidak ketahuan oleh {atasan}.", skor: 2 },
        { teks: "Langsung menandatangani daftar hadir untuk {rekan}.", skor: 1 },
      ],
      alasan: "memalsukan kehadiran melanggar integritas, sehingga harus ditolak dan diarahkan sesuai prosedur.",
    },
  ],
  "Anti-Radikalisme": [
    {
      teks: "Di {teknologi} beredar pesan yang mengajak anggota menolak ideologi negara dan memusuhi kelompok lain.",
      opsi: [
        { teks: "Tidak menyebarkan pesan tersebut, memeriksa kebenarannya, mengingatkan anggota grup secara sopan tentang pentingnya persatuan, dan melaporkan kepada {atasan} atau pihak berwenang bila mengarah pada ancaman.", skor: 5 },
        { teks: "Tidak menyebarkan pesan tersebut dan melaporkannya kepada {atasan} untuk ditindaklanjuti.", skor: 4 },
        { teks: "Mengabaikan pesan tersebut dan keluar dari grup percakapan.", skor: 3 },
        { teks: "Membalas pesan dengan emosi agar pengirim berhenti.", skor: 2 },
        { teks: "Meneruskan pesan tersebut ke grup lain untuk mencari pendapat.", skor: 1 },
      ],
      alasan: "menyikapi konten radikal berarti tidak menyebarkan, mengingatkan secara sopan, dan melaporkan kepada pihak berwenang bila mengarah pada ancaman.",
    },
    {
      teks: "Seorang {rekan} mulai sering menyampaikan pandangan yang menganggap kelompoknya paling benar dan kelompok lain harus dijauhi.",
      opsi: [
        { teks: "Mengajak {rekan} berbicara secara pribadi dengan sikap menghargai, mendengarkan kekhawatirannya, dan mengajak berpikir kritis serta menghormati keberagaman.", skor: 5 },
        { teks: "Menyampaikan kepada {atasan} agar {rekan} mendapat pembinaan yang tepat.", skor: 4 },
        { teks: "Menghindari {rekan} agar tidak terpengaruh pandangannya.", skor: 3 },
        { teks: "Membalas pandangan {rekan} di depan rekan lain agar tidak menyebar.", skor: 2 },
        { teks: "Mendukung pandangan {rekan} agar tetap akrab dengannya.", skor: 1 },
      ],
      alasan: "pendekatan dialog yang menghargai dan mengajak berpikir kritis lebih efektif mencegah paham eksklusif dan radikal.",
    },
    {
      teks: "Anda diminta menjadi pembicara dalam {acara} untuk menyampaikan pentingnya persatuan dalam keberagaman.",
      opsi: [
        { teks: "Menyiapkan materi yang mengajak peserta menghargai perbedaan, memberi contoh nyata sikap toleran, dan membuka diskusi yang inklusif.", skor: 5 },
        { teks: "Menyampaikan materi tentang persatuan sesuai referensi yang tersedia dengan bahasa yang mudah dipahami.", skor: 4 },
        { teks: "Menyampaikan materi singkat karena khawatir menyinggung peserta.", skor: 3 },
        { teks: "Menolak menjadi pembicara karena topiknya dianggap sensitif.", skor: 2 },
        { teks: "Menyampaikan materi yang hanya menekankan pandangan kelompok sendiri.", skor: 1 },
      ],
      alasan: "menyampaikan pesan persatuan perlu materi yang inklusif, contoh nyata, dan ruang diskusi yang menghargai perbedaan.",
    },
  ],
  "Kerja Sama Tim": [
    {
      teks: "Tim Anda mendapat tugas {tugas} dengan tenggat {waktu}, tetapi salah satu anggota tim tidak dapat menyelesaikan bagiannya.",
      opsi: [
        { teks: "Menghubungi anggota tersebut untuk memahami kendalanya, menawarkan bantuan atau pembagian ulang tugas secara adil, dan memastikan target tim tetap tercapai.", skor: 5 },
        { teks: "Membantu menyelesaikan bagian yang tertunda lalu melaporkan perkembangan kepada {atasan}.", skor: 4 },
        { teks: "Mengerjakan bagian tersebut sendiri tanpa berdiskusi dengan anggota tim.", skor: 3 },
        { teks: "Melaporkan anggota tersebut kepada {atasan} tanpa mencoba mencari solusi bersama.", skor: 2 },
        { teks: "Membiarkan bagian tersebut kosong karena bukan tanggung jawab Anda.", skor: 1 },
      ],
      alasan: "kerja sama tim yang baik mengedepankan komunikasi, pembagian tugas yang adil, dan pencapaian target bersama.",
    },
    {
      teks: "Dalam diskusi tim mengenai {tugas}, pendapat Anda berbeda dengan pendapat mayoritas anggota.",
      opsi: [
        { teks: "Menyampaikan pendapat dengan data dan alasan yang jelas, mendengarkan pandangan anggota lain, lalu menerima keputusan tim yang disepakati bersama.", skor: 5 },
        { teks: "Menyampaikan pendapat secara singkat lalu mengikuti keputusan mayoritas.", skor: 4 },
        { teks: "Memendam pendapat agar tidak memperpanjang diskusi.", skor: 3 },
        { teks: "Memaksa tim mengikuti pendapat Anda karena merasa paling benar.", skor: 2 },
        { teks: "Menolak terlibat dalam keputusan tim yang tidak sesuai pendapat Anda.", skor: 1 },
      ],
      alasan: "perbedaan pendapat dalam tim diselesaikan dengan argumentasi berbasis data, mendengarkan, dan menerima keputusan bersama.",
    },
    {
      teks: "Anda baru bergabung dalam tim yang sedang mengerjakan {tugas}. Anggota tim sudah saling mengenal lama.",
      opsi: [
        { teks: "Memperkenalkan diri, bertanya tentang peran dan alur kerja tim, lalu aktif menawarkan bantuan sesuai kemampuan.", skor: 5 },
        { teks: "Mengamati cara kerja tim terlebih dahulu dan mulai mengambil tugas setelah memahami alurnya.", skor: 4 },
        { teks: "Menunggu {atasan} memberikan tugas tanpa berinisiatif bertanya.", skor: 3 },
        { teks: "Bekerja sendiri agar tidak mengganggu tim yang sudah solid.", skor: 2 },
        { teks: "Merasa tersisih dan enggan berkomunikasi dengan tim.", skor: 1 },
      ],
      alasan: "anggota baru perlu proaktif berkenalan, memahami peran, dan menawarkan kontribusi sesuai kemampuan.",
    },
  ],
  "Kreativitas dan Inovasi": [
    {
      teks: "Proses {tugas} di {instansi} memakan waktu lama dan sering dikeluhkan {warga}.",
      opsi: [
        { teks: "Menganalisis penyebab lambatnya proses, mengusulkan perbaikan yang realistis kepada {atasan}, dan mencoba menerapkannya secara bertahap sambil memantau hasil.", skor: 5 },
        { teks: "Mengusulkan ide perbaikan kepada {atasan} berdasarkan pengalaman selama ini.", skor: 4 },
        { teks: "Mengikuti prosedur yang ada meskipun mengetahui prosesnya lambat.", skor: 3 },
        { teks: "Menyarankan perubahan besar tanpa mempertimbangkan sumber daya yang tersedia.", skor: 2 },
        { teks: "Menganggap keluhan {warga} wajar dan tidak perlu diubah.", skor: 1 },
      ],
      alasan: "inovasi yang baik bertolak dari analisis masalah, usulan realistis, penerapan bertahap, dan evaluasi hasil.",
    },
    {
      teks: "Anda ditugaskan mengerjakan {tugas} yang sebelumnya selalu dikerjakan dengan cara lama.",
      opsi: [
        { teks: "Mencari referensi cara kerja yang lebih efisien, mencoba pendekatan baru yang sesuai kebutuhan, dan mengevaluasi hasilnya bersama tim.", skor: 5 },
        { teks: "Mencoba satu ide baru yang sederhana untuk memperbaiki cara kerja lama.", skor: 4 },
        { teks: "Mengerjakan dengan cara lama karena sudah terbukti berhasil.", skor: 3 },
        { teks: "Mencoba cara baru tanpa perencanaan dan evaluasi.", skor: 2 },
        { teks: "Menolak mencoba cara baru karena takut gagal.", skor: 1 },
      ],
      alasan: "kreativitas dan inovasi perlu disertai pencarian referensi, uji coba, dan evaluasi bersama tim.",
    },
    {
      teks: "Dalam {acara}, panitia kekurangan dana untuk menjalankan seluruh rencana kegiatan.",
      opsi: [
        { teks: "Mengajak tim mencari alternatif kegiatan yang tetap mencapai tujuan dengan biaya lebih rendah, termasuk menjajaki kerja sama dengan pihak lain.", skor: 5 },
        { teks: "Mengusulkan pengurangan beberapa item kegiatan agar sesuai anggaran.", skor: 4 },
        { teks: "Melaksanakan kegiatan dengan anggaran seadanya tanpa perencanaan ulang.", skor: 3 },
        { teks: "Meminta tambahan dana tanpa memberikan alternatif.", skor: 2 },
        { teks: "Membatalkan kegiatan karena dana tidak cukup.", skor: 1 },
      ],
      alasan: "keterbatasan dana mendorong kreativitas mencari alternatif yang tetap mencapai tujuan dan menjajaki kerja sama.",
    },
  ],
  "Orientasi pada Hasil": [
    {
      teks: "Anda diberi target {tugas} dengan hasil yang harus dicapai pada {waktu}, tetapi ada kendala: {masalah}.",
      opsi: [
        { teks: "Mengidentifikasi kendala, menyusun langkah perbaikan yang terukur, melibatkan pihak terkait, dan memantau kemajuan hingga target tercapai.", skor: 5 },
        { teks: "Mencari solusi atas kendala lalu melaporkan perkembangan kepada {atasan}.", skor: 4 },
        { teks: "Melanjutkan pekerjaan sesuai rencana sambil berharap kendala selesai sendiri.", skor: 3 },
        { teks: "Menunda pekerjaan sampai kendala benar-benar hilang.", skor: 2 },
        { teks: "Menganggap target tidak mungkin dicapai lalu berhenti berusaha.", skor: 1 },
      ],
      alasan: "orientasi pada hasil ditunjukkan dengan mengidentifikasi kendala, menyusun langkah terukur, dan memantau pencapaian target.",
    },
    {
      teks: "Hasil {tugas} yang Anda selesaikan mendapat masukan perbaikan dari {atasan} menjelang tenggat {waktu}.",
      opsi: [
        { teks: "Segera memahami masukan, memperbaiki pekerjaan sesuai catatan, dan memastikan hasil akhir memenuhi standar sebelum diserahkan.", skor: 5 },
        { teks: "Memperbaiki bagian yang paling penting sesuai masukan lalu menyerahkan hasilnya.", skor: 4 },
        { teks: "Memperbaiki sebagian kecil agar cepat selesai.", skor: 3 },
        { teks: "Menyerahkan pekerjaan apa adanya karena tenggat sudah dekat.", skor: 2 },
        { teks: "Menolak masukan karena pekerjaan sudah dianggap selesai.", skor: 1 },
      ],
      alasan: "masukan atasan menjelang tenggat perlu ditindaklanjuti agar hasil akhir memenuhi standar.",
    },
    {
      teks: "Anda melihat {warga} kesulitan memahami prosedur {kebutuhan} di {instansi}, padahal Anda sedang menyelesaikan {tugas}.",
      opsi: [
        { teks: "Menyelesaikan pekerjaan yang sedang ditangani secepatnya, lalu membantu {warga} memahami prosedur hingga ia mengerti.", skor: 5 },
        { teks: "Meminta rekan lain membantu {warga} sementara Anda menyelesaikan tugas.", skor: 4 },
        { teks: "Memberikan brosur prosedur kepada {warga} agar membacanya sendiri.", skor: 3 },
        { teks: "Menyarankan {warga} bertanya kepada petugas lain setelah Anda selesai.", skor: 2 },
        { teks: "Mengabaikan {warga} karena bukan bagian dari tugas Anda.", skor: 1 },
      ],
      alasan: "orientasi pada hasil tetap memperhatikan penyelesaian masalah warga secara tuntas tanpa mengabaikan tugas yang sedang ditangani.",
    },
  ],
};

function soalTkpUntukPaket(paket) {
  const hasil = [];
  const subs = Object.keys(tkpTemplates);
  subs.forEach((sub, s) => {
    const tpls = tkpTemplates[sub];
    const count = s < 5 ? 5 : 4;
    const start = [0, 5, 10, 15][paket];
    for (let j = 0; j < count; j += 1) {
      const v = start + j;
      const tpl = tpls[v % 3];
      const fill = Math.floor(v / 3);
      hasil.push({
        subTopik: sub,
        pertanyaan: isi(tpl.teks, fill),
        opsi: tpl.opsi.map((o) => ({ teks: isi(o.teks, fill), skor: o.skor })),
        pembahasan: `Pilihan dengan skor 5 paling tepat karena ${isi(tpl.alasan, fill)} Pilihan lain memiliki skor lebih rendah karena kurang menunjukkan sikap tersebut. Penilaian TKP menggunakan skala 1–5 pada setiap opsi.`,
      });
    }
  });
  return hasil;
}

// =====================================================================
// RAKIT SOAL + OPSI
// =====================================================================

function buatSoalPilihanGanda(item, rng, kategori, subTopik, paket, urutan) {
  let benar;
  let salah;
  if (item.jawabAngka !== undefined) {
    const hasil = opsiNumerik(item.jawabAngka, rng, item.format ?? ((v) => String(v)));
    benar = hasil.benar;
    salah = hasil.salah;
  } else {
    benar = item.benar;
    salah = item.salah;
  }
  const unikSalah = [...new Set(salah)].filter((s) => s !== benar);
  if (unikSalah.length < 4) {
    throw new Error(`Opsi salah kurang untuk soal: ${item.pertanyaan ?? item.q} | sub=${item.subTopik} | benar=${benar} | salah=${JSON.stringify(salah)}`);
  }
  const opsiAcak = shuffle(
    [{ teks: benar, nilai: 5 }, ...unikSalah.slice(0, 4).map((teks) => ({ teks, nilai: 0 }))],
    rng,
  );
  const label = ["A", "B", "C", "D", "E"];
  const opsi = opsiAcak.map((o, i) => ({ label: label[i], teks: o.teks, nilai: o.nilai }));
  const hurufBenar = opsi.find((o) => o.nilai === 5).label;
  const pembahasan = `Jawaban: ${hurufBenar}. ${item.bahas}`;
  return {
    kategori,
    subTopik,
    level: ["mudah", "sedang", "sulit"][(paket + urutan) % 3],
    pertanyaan: item.pertanyaan ?? item.q,
    opsi,
    pembahasan,
    sumber: "Dummy internal",
  };
}

function buatSoalTkp(item, rng) {
  const opsiAcak = shuffle(item.opsi, rng);
  const label = ["A", "B", "C", "D", "E"];
  const opsi = opsiAcak.map((o, i) => ({ label: label[i], teks: o.teks, nilai: o.skor }));
  const nilaiSet = new Set(opsi.map((o) => o.nilai));
  if (nilaiSet.size !== 5 || ![1, 2, 3, 4, 5].every((n) => nilaiSet.has(n))) {
    throw new Error("Opsi TKP harus bernilai 1–5 masing-masing satu.");
  }
  return {
    kategori: "tkp",
    subTopik: item.subTopik,
    level: "sedang",
    pertanyaan: item.pertanyaan,
    opsi,
    pembahasan: item.pembahasan,
    sumber: "Dummy internal",
  };
}

function csvEscape(v) {
  const s = String(v ?? "");
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

const HEADER = [
  "kategori",
  "sub_topik",
  "level",
  "pertanyaan",
  "opsi_a",
  "nilai_a",
  "opsi_b",
  "nilai_b",
  "opsi_c",
  "nilai_c",
  "opsi_d",
  "nilai_d",
  "opsi_e",
  "nilai_e",
  "pembahasan",
  "sumber",
];

function keCsv(daftar) {
  const baris = [HEADER.join(",")];
  for (const s of daftar) {
    const o = Object.fromEntries(s.opsi.map((x) => [x.label.toLowerCase(), x]));
    baris.push(
      [
        s.kategori,
        s.subTopik,
        s.level,
        s.pertanyaan,
        o.a.teks,
        o.a.nilai,
        o.b.teks,
        o.b.nilai,
        o.c.teks,
        o.c.nilai,
        o.d.teks,
        o.d.nilai,
        o.e.teks,
        o.e.nilai,
        s.pembahasan,
        s.sumber,
      ]
        .map(csvEscape)
        .join(","),
    );
  }
  return `${baris.join("\n")}\n`;
}

mkdirSync(OUT_DIR, { recursive: true });

const semuaPaket = [];
const kodeTerpakai = { twk: 0, tiu: 0, tkp: 0 };
const pertanyaanTerpakai = new Set();

for (let p = 0; p < PAKET; p += 1) {
  const rng = mulberry32(90000 + p * 7919);
  const twkItems = soalTwkUntukPaket(p);
  const tiuItems = soalTiuUntukPaket(p);
  const tkpItems = soalTkpUntukPaket(p);

  const soalPaket = [];

  twkItems.forEach((item, i) => {
    const soal = buatSoalPilihanGanda(item, rng, "twk", item.subTopik, p, i);
    kodeTerpakai.twk += 1;
    soal.kode = `TWK-${String(kodeTerpakai.twk).padStart(4, "0")}`;
    soalPaket.push(soal);
  });

  tiuItems.forEach((item, i) => {
    const soal = buatSoalPilihanGanda(item, rng, "tiu", item.subTopik, p, i + 30);
    kodeTerpakai.tiu += 1;
    soal.kode = `TIU-${String(kodeTerpakai.tiu).padStart(4, "0")}`;
    soalPaket.push(soal);
  });

  tkpItems.forEach((item) => {
    const soal = buatSoalTkp(item, rng);
    kodeTerpakai.tkp += 1;
    soal.kode = `TKP-${String(kodeTerpakai.tkp).padStart(4, "0")}`;
    soalPaket.push(soal);
  });

  if (soalPaket.length !== 110) {
    throw new Error(`Paket ${p + 1} berisi ${soalPaket.length} soal, seharusnya 110.`);
  }
  for (const s of soalPaket) {
    if (pertanyaanTerpakai.has(s.pertanyaan)) {
      throw new Error(`Pertanyaan duplikat (paket ${p + 1}, ${s.kode}): ${s.pertanyaan}`);
    }
    pertanyaanTerpakai.add(s.pertanyaan);
  }

  const meta = {
    nomor: p + 1,
    judul: `Tryout SKD CPNS — Paket ${p + 1}${p === 0 ? " (Gratis)" : ""}`,
    deskripsi:
      p === 0
        ? "Tryout simulasi CAT SKD CPNS paket 1. Gratis untuk semua peserta terdaftar: 110 soal (TWK 30, TIU 35, TKP 45), 100 menit."
        : `Tryout simulasi CAT SKD CPNS paket ${p + 1}: 110 soal (TWK 30, TIU 35, TKP 45), 100 menit.`,
    durasiMenit: 100,
    gratis: p === 0,
    urutan: p + 1,
    soal: soalPaket,
  };
  semuaPaket.push(meta);

  writeFileSync(join(OUT_DIR, `paket-${p + 1}.csv`), keCsv(soalPaket), "utf8");
}

writeFileSync(join(OUT_DIR, "seed.json"), JSON.stringify(semuaPaket, null, 2), "utf8");

const ringkasan = semuaPaket.map((p) => {
  const hitung = (k) => p.soal.filter((s) => s.kategori === k).length;
  return `Paket ${p.nomor}: ${p.soal.length} soal (TWK ${hitung("twk")}, TIU ${hitung("tiu")}, TKP ${hitung("tkp")})${p.gratis ? " [gratis]" : ""}`;
});
console.log(ringkasan.join("\n"));
console.log(`Total soal: ${semuaPaket.reduce((a, p) => a + p.soal.length, 0)}`);
console.log(`Output: ${OUT_DIR}`);
