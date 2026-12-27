export type ItemJawaban = {
  soalId: string;
  opsiId: string | null;
  ragu: boolean;
};

export type StatusAntrean = "tersimpan" | "menyimpan" | "menunggu" | "gagal" | "offline";

export type HasilSimpanJawaban =
  | { ok: true }
  | { ok: false; kode: string; pesan: string };

export type InfoStatusAntrean = {
  status: StatusAntrean;
  sisa: number;
  pesan?: string;
};

type PenyimpananSederhana = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export type OpsiAntreanJawaban = {
  simpan: (item: ItemJawaban) => Promise<HasilSimpanJawaban>;
  onStatus?: (info: InfoStatusAntrean) => void;
  onGagalPermanen?: (kode: string, pesan: string) => void;
  onWaktuHabis?: () => void;
  kunciPenyimpanan?: string;
  penyimpanan?: PenyimpananSederhana | null;
  jadwalUlang?: (fn: () => void, ms: number) => () => void;
  daring?: () => boolean;
  dengarkanDaring?: (cb: () => void) => () => void;
};

export type AntreanJawaban = {
  kirim: (item: ItemJawaban) => void;
  tungguKosong: (batasMs?: number) => Promise<boolean>;
  jumlahMenunggu: () => number;
  cobaSekarang: () => void;
  hancurkan: () => void;
};

function validasiItem(nilai: unknown): ItemJawaban | null {
  if (typeof nilai !== "object" || nilai === null) return null;
  const r = nilai as Record<string, unknown>;
  if (typeof r.soalId !== "string" || r.soalId.length === 0) return null;
  if (r.opsiId !== null && typeof r.opsiId !== "string") return null;
  if (typeof r.ragu !== "boolean") return null;
  return { soalId: r.soalId, opsiId: r.opsiId, ragu: r.ragu };
}

export function muatAntreanTersimpan(
  kunci: string | undefined,
  penyimpanan: PenyimpananSederhana | null | undefined,
): ItemJawaban[] {
  if (!kunci || !penyimpanan) return [];
  try {
    const mentah = penyimpanan.getItem(kunci);
    if (!mentah) return [];
    const data: unknown = JSON.parse(mentah);
    if (!Array.isArray(data)) return [];
    const hasil: ItemJawaban[] = [];
    for (const entri of data) {
      const item = validasiItem(entri);
      if (item) hasil.push(item);
    }
    return hasil;
  } catch {
    return [];
  }
}

function dengarkanDaringBawaan(cb: () => void): () => void {
  if (typeof window === "undefined") return () => undefined;
  window.addEventListener("online", cb);
  return () => window.removeEventListener("online", cb);
}

export function buatAntreanJawaban(opsi: OpsiAntreanJawaban): AntreanJawaban {
  const jadwalUlang =
    opsi.jadwalUlang ??
    ((fn: () => void, ms: number) => {
      const id = setTimeout(fn, ms);
      return () => clearTimeout(id);
    });
  const daring = opsi.daring ?? (() => (typeof navigator === "undefined" ? true : navigator.onLine !== false));
  const dengarkanDaring = opsi.dengarkanDaring ?? dengarkanDaringBawaan;

  let menunggu = new Map<string, ItemJawaban>();
  let sedangProses: ItemJawaban | null = null;
  let timerUlang: (() => void) | null = null;
  let lepasDaring: (() => void) | null = null;
  let percobaan = 0;
  let memproses = false;
  let hancur = false;
  let kunciStatus = "";

  const penunggu: Array<{ selesai: (lunas: boolean) => void }> = [];

  const tersimpanAwal = muatAntreanTersimpan(opsi.kunciPenyimpanan, opsi.penyimpanan);
  for (const item of tersimpanAwal) menunggu.set(item.soalId, item);

  function jumlahTersisa() {
    return menunggu.size + (sedangProses ? 1 : 0);
  }

  function simpanKePenyimpanan() {
    if (!opsi.kunciPenyimpanan || !opsi.penyimpanan) return;
    const daftar: ItemJawaban[] = [];
    if (sedangProses) daftar.push(sedangProses);
    for (const item of menunggu.values()) daftar.push(item);
    try {
      if (daftar.length === 0) opsi.penyimpanan.removeItem(opsi.kunciPenyimpanan);
      else opsi.penyimpanan.setItem(opsi.kunciPenyimpanan, JSON.stringify(daftar));
    } catch {
      return;
    }
  }

  function emit(status: StatusAntrean, pesan?: string) {
    const sisa = jumlahTersisa();
    const kunci = `${status}|${sisa}|${pesan ?? ""}`;
    if (kunci === kunciStatus) return;
    kunciStatus = kunci;
    opsi.onStatus?.({ status, sisa, pesan });
  }

  function batalkanTimer() {
    if (timerUlang) {
      timerUlang();
      timerUlang = null;
    }
  }

  function lepasListenerDaring() {
    if (lepasDaring) {
      lepasDaring();
      lepasDaring = null;
    }
  }

  function pasangListenerDaring() {
    if (lepasDaring || hancur) return;
    lepasDaring = dengarkanDaring(() => {
      lepasListenerDaring();
      if (!hancur) cobaSekarang();
    });
  }

  function selesaikanPenunggu() {
    if (menunggu.size > 0 || sedangProses) return;
    for (const p of [...penunggu]) p.selesai(true);
  }

  async function proses(): Promise<void> {
    if (hancur || memproses) return;
    batalkanTimer();
    memproses = true;

    try {
      while (!hancur && menunggu.size > 0) {
        if (!daring()) {
          emit("offline");
          pasangListenerDaring();
          return;
        }
        lepasListenerDaring();

        const pertama = menunggu.entries().next().value;
        if (!pertama) break;
        const [kunciSoal, item] = pertama as [string, ItemJawaban];

        menunggu.delete(kunciSoal);
        sedangProses = item;
        simpanKePenyimpanan();
        emit("menyimpan");

        let hasil: HasilSimpanJawaban;
        try {
          hasil = await opsi.simpan(item);
        } catch {
          hasil = { ok: false, kode: "JARINGAN", pesan: "Koneksi terputus." };
        }

        if (hancur) return;

        if (hasil.ok) {
          sedangProses = null;
          percobaan = 0;
          simpanKePenyimpanan();
          if (menunggu.size === 0) {
            emit("tersimpan");
            selesaikanPenunggu();
          } else {
            emit("menyimpan");
          }
          continue;
        }

        sedangProses = null;

        if (hasil.kode === "WAKTU_HABIS") {
          menunggu.clear();
          simpanKePenyimpanan();
          emit("gagal", hasil.pesan);
          selesaikanPenunggu();
          opsi.onWaktuHabis?.();
          return;
        }

        if (
          hasil.kode === "SUDAH_SELESAI" ||
          hasil.kode === "SESI_TIDAK_ADA" ||
          hasil.kode === "SESI_BERGANTI" ||
          hasil.kode === "HARUS_LOGIN"
        ) {
          menunggu.clear();
          simpanKePenyimpanan();
          emit("gagal", hasil.pesan);
          selesaikanPenunggu();
          opsi.onGagalPermanen?.(hasil.kode, hasil.pesan);
          return;
        }

        if (
          hasil.kode === "SOAL_TIDAK_VALID" ||
          hasil.kode === "OPSI_TIDAK_VALID" ||
          hasil.kode === "VALIDASI"
        ) {
          simpanKePenyimpanan();
          opsi.onGagalPermanen?.(hasil.kode, hasil.pesan);
          continue;
        }

        if (!menunggu.has(item.soalId)) {
          const ulang = new Map<string, ItemJawaban>([[item.soalId, item]]);
          for (const [k, v] of menunggu) ulang.set(k, v);
          menunggu = ulang;
        }
        percobaan += 1;
        simpanKePenyimpanan();
        emit(daring() ? "gagal" : "offline", hasil.pesan);

        if (!daring()) {
          pasangListenerDaring();
          return;
        }

        const jeda = Math.min(15000, 1000 * 2 ** Math.min(percobaan - 1, 4));
        timerUlang = jadwalUlang(() => {
          timerUlang = null;
          if (!hancur) void proses();
        }, jeda);
        return;
      }

      if (menunggu.size === 0 && !sedangProses && !hancur) {
        emit("tersimpan");
        selesaikanPenunggu();
      }
    } finally {
      memproses = false;
    }
  }

  function cobaSekarang() {
    if (hancur) return;
    batalkanTimer();
    if (memproses) return;
    if (menunggu.size > 0) void proses();
  }

  function kirim(item: ItemJawaban) {
    if (hancur) return;
    menunggu.set(item.soalId, { ...item });
    simpanKePenyimpanan();
    if (memproses) emit("menyimpan");
    else emit(daring() ? "menunggu" : "offline");
    if (daring()) cobaSekarang();
    else pasangListenerDaring();
  }

  function tungguKosong(batasMs?: number): Promise<boolean> {
    if (menunggu.size === 0 && !sedangProses) return Promise.resolve(true);
    return new Promise<boolean>((resolve) => {
      let tuntas = false;
      let batal: (() => void) | null = null;
      const penungguBaru = {
        selesai: (lunas: boolean) => {
          if (tuntas) return;
          tuntas = true;
          if (batal) {
            batal();
            batal = null;
          }
          const i = penunggu.indexOf(penungguBaru);
          if (i >= 0) penunggu.splice(i, 1);
          resolve(lunas);
        },
      };
      if (typeof batasMs === "number" && Number.isFinite(batasMs)) {
        batal = jadwalUlang(() => penungguBaru.selesai(false), batasMs);
      }
      penunggu.push(penungguBaru);
    });
  }

  function hancurkan() {
    if (hancur) return;
    hancur = true;
    batalkanTimer();
    lepasListenerDaring();
    for (const p of [...penunggu]) p.selesai(false);
  }

  if (menunggu.size > 0) void proses();

  return {
    kirim,
    tungguKosong,
    jumlahMenunggu: jumlahTersisa,
    cobaSekarang,
    hancurkan,
  };
}
