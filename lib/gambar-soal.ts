import type { Supabase } from "@/lib/rpc";

export const BUCKET_SOAL = "soal";
export const PREFIX_GAMBAR_SOAL = "soal/";
export const UMUR_SIGNED_URL_GAMBAR_DETIK = 60 * 60 * 6;
export const MAKS_UKURAN_GAMBAR_BYTE = 5 * 1024 * 1024;
export const MIME_GAMBAR_DIIZINKAN = [
  "image/png",
  "image/jpeg",
  "image/webp",
] as const;

export function urlGambarHttpAman(
  nilai: string | null | undefined,
): string | null {
  if (!nilai) return null;
  try {
    const parsed = new URL(nilai);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return nilai;
    }
  } catch {
    return null;
  }
  return null;
}

export function kunciGambarSoal(
  nilai: string | null | undefined,
): string | null {
  if (!nilai) return null;
  const bersih = nilai.trim();
  if (!bersih || /^https?:\/\//i.test(bersih)) return null;
  if (!bersih.startsWith(PREFIX_GAMBAR_SOAL)) return null;
  const kunci = bersih.slice(PREFIX_GAMBAR_SOAL.length);
  if (!kunci || kunci.startsWith("/") || kunci.includes("..")) return null;
  return kunci;
}

export function ambilUrlGambar(
  peta: Map<string, string>,
  nilai: string | null | undefined,
): string | null {
  if (!nilai) return null;
  return peta.get(nilai.trim()) ?? null;
}

export async function petakanUrlGambarSoal(
  supabase: Supabase,
  daftarNilai: (string | null | undefined)[],
): Promise<Map<string, string>> {
  const peta = new Map<string, string>();
  const kunciUnik = new Set<string>();
  const nilaiAsliPerKunci = new Map<string, string>();

  for (const mentah of daftarNilai) {
    if (typeof mentah !== "string") continue;
    const nilai = mentah.trim();
    if (!nilai || peta.has(nilai)) continue;

    const urlHttp = urlGambarHttpAman(nilai);
    if (urlHttp) {
      peta.set(nilai, urlHttp);
      continue;
    }

    const kunci = kunciGambarSoal(nilai);
    if (kunci && !kunciUnik.has(kunci)) {
      kunciUnik.add(kunci);
      nilaiAsliPerKunci.set(kunci, nilai);
    }
  }

  if (kunciUnik.size === 0) return peta;

  const { data, error } = await supabase.storage
    .from(BUCKET_SOAL)
    .createSignedUrls(
      Array.from(kunciUnik),
      UMUR_SIGNED_URL_GAMBAR_DETIK,
    );

  if (error || !data) return peta;

  for (const item of data) {
    if (!item.path || !item.signedUrl || item.error) continue;
    const nilaiAsli =
      nilaiAsliPerKunci.get(item.path) ??
      `${PREFIX_GAMBAR_SOAL}${item.path}`;
    peta.set(nilaiAsli, item.signedUrl);
  }

  return peta;
}
