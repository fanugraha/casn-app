import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import {
  daftarPembahasanSchema,
  daftarSoalSesiSchema,
  hasilTryoutSchema,
  simpanJawabanSchema,
  uuidSchema,
  type HasilTryout,
  type SimpanJawabanInput,
  type SoalPembahasan,
  type SoalSesi,
} from "@/lib/validation/cat";

export type Supabase = SupabaseClient<Database>;

const KODE_DIKENAL = [
  "HARUS_LOGIN",
  "SESI_BERGANTI",
  "TRYOUT_TIDAK_ADA",
  "PERLU_PREMIUM",
  "SESI_TIDAK_ADA",
  "SUDAH_SELESAI",
  "WAKTU_HABIS",
  "SOAL_TIDAK_VALID",
  "OPSI_TIDAK_VALID",
] as const;

type KodeErrorDb = (typeof KODE_DIKENAL)[number];
export type KodeErrorRpc = KodeErrorDb | "VALIDASI" | "JARINGAN" | "TIDAK_DIKENAL";

const PESAN: Record<KodeErrorRpc, string> = {
  HARUS_LOGIN: "Sesi login kamu sudah berakhir. Silakan masuk lagi.",
  SESI_BERGANTI:
    "Akun ini baru saja masuk di perangkat lain. Sesi ini sudah berakhir; silakan masuk lagi.",
  TRYOUT_TIDAK_ADA: "Tryout tidak ditemukan atau sudah tidak tersedia.",
  PERLU_PREMIUM: "Tryout ini hanya untuk peserta Paket Lengkap atau pembeli 1 paket soal ini.",
  SESI_TIDAK_ADA: "Sesi tryout tidak ditemukan.",
  SUDAH_SELESAI: "Tryout sudah selesai.",
  WAKTU_HABIS: "Waktu pengerjaan sudah habis.",
  SOAL_TIDAK_VALID: "Soal tidak valid untuk tryout ini.",
  OPSI_TIDAK_VALID: "Pilihan jawaban tidak valid.",
  VALIDASI: "Data yang dikirim tidak valid.",
  JARINGAN: "Koneksi terputus. Jawaban akan dikirim ulang saat online.",
  TIDAK_DIKENAL: "Terjadi kesalahan. Coba lagi sebentar lagi.",
};

export type HasilRpc<T> =
  | { ok: true; data: T }
  | { ok: false; kode: KodeErrorRpc; pesan: string };

type ErrorMirip = { message?: unknown; name?: unknown; code?: unknown } | null | undefined;

function gagal(kode: KodeErrorRpc, pesan = PESAN[kode]): HasilRpc<never> {
  return { ok: false, kode, pesan };
}

function petakanError(error: unknown): { kode: KodeErrorRpc; pesan: string } {
  const e = (typeof error === "object" && error !== null ? error : {}) as ErrorMirip;
  const mentah = typeof e?.message === "string" ? e.message : "";
  const pesanKecil = mentah.toLowerCase();
  const besar = mentah.toUpperCase();

  const kodeDb = KODE_DIKENAL.find((kode) => besar.includes(kode));
  if (kodeDb) return { kode: kodeDb, pesan: PESAN[kodeDb] };

  const indikasiJaringan =
    error instanceof TypeError ||
    pesanKecil.includes("fetch failed") ||
    pesanKecil.includes("failed to fetch") ||
    pesanKecil.includes("load failed") ||
    pesanKecil.includes("network") ||
    pesanKecil.includes("timeout") ||
    pesanKecil.includes("offline") ||
    pesanKecil.includes("econn") ||
    e?.name === "AbortError";
  if (indikasiJaringan) return { kode: "JARINGAN", pesan: PESAN.JARINGAN };

  return { kode: "TIDAK_DIKENAL", pesan: PESAN.TIDAK_DIKENAL };
}

async function panggil<T>(
  fn: () => PromiseLike<{ data: T | null; error: unknown }>,
): Promise<{ data: T | null; error: unknown }> {
  try {
    return await fn();
  } catch (error) {
    return { data: null, error };
  }
}

export async function rpcMulaiTryout(
  supabase: Supabase,
  tryoutId: string,
): Promise<HasilRpc<string>> {
  if (!uuidSchema.safeParse(tryoutId).success) return gagal("VALIDASI");

  for (let percobaan = 0; percobaan < 3; percobaan += 1) {
    const { data, error } = await panggil(() =>
      supabase.rpc("mulai_tryout", { p_tryout_id: tryoutId }),
    );
    if (!error && typeof data === "string" && data.length > 0) {
      return { ok: true, data };
    }
    if (error) {
      const e = error as ErrorMirip;
      if (e?.code === "23505") continue;
      return { ok: false, ...petakanError(error) };
    }
    break;
  }

  return gagal("TIDAK_DIKENAL");
}

export async function rpcAmbilSoalSesi(
  supabase: Supabase,
  sesiId: string,
): Promise<HasilRpc<SoalSesi[]>> {
  if (!uuidSchema.safeParse(sesiId).success) return gagal("VALIDASI");

  const { data, error } = await panggil(() =>
    supabase.rpc("ambil_soal_sesi", { p_sesi_id: sesiId }),
  );
  if (error) return { ok: false, ...petakanError(error) };

  const parsed = daftarSoalSesiSchema.safeParse(data ?? []);
  if (!parsed.success) return gagal("TIDAK_DIKENAL");
  return { ok: true, data: parsed.data };
}

export async function rpcSimpanJawaban(
  supabase: Supabase,
  input: SimpanJawabanInput,
): Promise<HasilRpc<null>> {
  const parsed = simpanJawabanSchema.safeParse(input);
  if (!parsed.success) return gagal("VALIDASI");

  const { error } = await panggil(() =>
    supabase.rpc("simpan_jawaban", {
      p_sesi_id: parsed.data.sesiId,
      p_soal_id: parsed.data.soalId,
      p_opsi_id: parsed.data.opsiId as string,
      p_ragu: parsed.data.ragu,
    }),
  );
  if (error) return { ok: false, ...petakanError(error) };
  return { ok: true, data: null };
}

export async function rpcSelesaikanTryout(
  supabase: Supabase,
  sesiId: string,
): Promise<HasilRpc<HasilTryout>> {
  if (!uuidSchema.safeParse(sesiId).success) return gagal("VALIDASI");

  const { data, error } = await panggil(() =>
    supabase.rpc("selesaikan_tryout", { p_sesi_id: sesiId }),
  );
  if (error) return { ok: false, ...petakanError(error) };

  const parsed = hasilTryoutSchema.safeParse(data);
  if (!parsed.success) return gagal("TIDAK_DIKENAL");
  return { ok: true, data: parsed.data };
}

export async function rpcLihatPembahasan(
  supabase: Supabase,
  sesiId: string,
): Promise<HasilRpc<SoalPembahasan[]>> {
  if (!uuidSchema.safeParse(sesiId).success) return gagal("VALIDASI");

  const { data, error } = await panggil(() =>
    supabase.rpc("lihat_pembahasan", { p_sesi_id: sesiId }),
  );
  if (error) return { ok: false, ...petakanError(error) };

  const parsed = daftarPembahasanSchema.safeParse(data ?? []);
  if (!parsed.success) return gagal("TIDAK_DIKENAL");
  return { ok: true, data: parsed.data };
}
