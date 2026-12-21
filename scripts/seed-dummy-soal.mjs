// Seed data dummy 4 paket tryout SKD ke Supabase (remote/lokal).
// Butuh env: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY (jangan commit nilainya).
// Jalankan: node scripts/seed-dummy-soal.mjs
import { readFileSync } from "node:fs";
import { join } from "node:path";

const URL_DASAR = process.env.SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!URL_DASAR || !SERVICE_KEY) {
  console.error("SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY wajib diisi.");
  process.exit(1);
}

const REST = `${URL_DASAR.replace(/\/$/, "")}/rest/v1`;
const headers = {
  apikey: SERVICE_KEY,
  Authorization: `Bearer ${SERVICE_KEY}`,
  "Content-Type": "application/json",
};

async function api(path, opsi = {}) {
  const res = await fetch(`${REST}/${path}`, { ...opsi, headers: { ...headers, ...(opsi.headers ?? {}) } });
  const teks = await res.text();
  if (!res.ok) {
    throw new Error(`${opsi.method ?? "GET"} ${path} → ${res.status}: ${teks.slice(0, 500)}`);
  }
  return teks ? JSON.parse(teks) : null;
}

function url(path, params) {
  const q = new URLSearchParams(params);
  return `${path}?${q.toString()}`;
}

const seed = JSON.parse(readFileSync(join(process.cwd(), "dummy-soal", "seed.json"), "utf8"));
const semuaSoal = seed.flatMap((p) => p.soal.map((s) => ({ ...s, nomorPaket: p.nomor })));

// ---------- 1. Bersihkan data dummy lama (hanya yang bertanda sumber dummy) ----------
const tryoutLama = await api(url("tryout", { select: "id,judul", "judul": "like.Tryout SKD CPNS*" }));
if (tryoutLama.length > 0) {
  const ids = tryoutLama.map((t) => t.id);
  const sesi = await api(url("sesi_tryout", { select: "id", "tryout_id": `in.(${ids.join(",")})`, limit: "1" }));
  if (sesi.length > 0) {
    throw new Error("Ada sesi tryout peserta pada paket dummy. Hapus sesi tersebut dulu sebelum seed ulang.");
  }
  await api(url("tryout", { "id": `in.(${ids.join(",")})` }), { method: "DELETE" });
  console.log(`Hapus ${ids.length} tryout dummy lama.`);
}

const soaLama = await api(url("soal", { select: "id", sumber: "eq.Dummy internal", limit: "1" }));
if (soaLama.length > 0) {
  try {
    await api(url("soal", { sumber: "eq.Dummy internal" }), { method: "DELETE" });
  } catch (err) {
    throw new Error(
      `Gagal menghapus soal dummy lama (mungkin masih dipakai jawaban peserta): ${err instanceof Error ? err.message : err}`,
    );
  }
  console.log("Hapus soal dummy lama.");
}

// ---------- 2. Insert tryout ----------
const tryoutBaru = await api("tryout", {
  method: "POST",
  headers: { Prefer: "return=representation" },
  body: JSON.stringify(
    seed.map((p) => ({
      judul: p.judul,
      deskripsi: p.deskripsi,
      durasi_menit: p.durasiMenit,
      gratis: p.gratis,
      aktif: true,
      urutan: p.urutan,
    })),
  ),
});
const idTryoutByNomor = new Map();
for (const t of tryoutBaru) {
  const cocok = seed.find((p) => p.judul === t.judul);
  if (!cocok) throw new Error(`Tryout tak dikenal: ${t.judul}`);
  idTryoutByNomor.set(cocok.nomor, t.id);
}
console.log(`Insert ${tryoutBaru.length} tryout.`);

// ---------- 3. Insert soal ----------
const sekarang = new Date().toISOString();
const idSoalByKode = new Map();
const batchSize = 50;
for (let i = 0; i < semuaSoal.length; i += batchSize) {
  const batch = semuaSoal.slice(i, i + batchSize).map((s) => ({
    kode: s.kode,
    kategori: s.kategori,
    sub_topik: s.subTopik,
    level: s.level,
    pertanyaan: s.pertanyaan,
    pembahasan: s.pembahasan,
    status: "siap",
    aktif: true,
    sumber: s.sumber,
    updated_at: sekarang,
  }));
  const hasil = await api("soal", {
    method: "POST",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify(batch),
  });
  for (const row of hasil) idSoalByKode.set(row.kode, row.id);
}
console.log(`Insert ${idSoalByKode.size} soal.`);

// ---------- 4. Insert opsi_soal ----------
const semuaOpsi = [];
for (const s of semuaSoal) {
  const soalId = idSoalByKode.get(s.kode);
  if (!soalId) throw new Error(`ID soal tidak ditemukan untuk ${s.kode}`);
  for (const o of s.opsi) {
    semuaOpsi.push({ soal_id: soalId, label: o.label, teks: o.teks, nilai: o.nilai });
  }
}
for (let i = 0; i < semuaOpsi.length; i += 500) {
  await api("opsi_soal", { method: "POST", body: JSON.stringify(semuaOpsi.slice(i, i + 500)) });
}
console.log(`Insert ${semuaOpsi.length} opsi.`);

// ---------- 5. Insert tryout_soal ----------
const susunan = [];
for (const p of seed) {
  const tryoutId = idTryoutByNomor.get(p.nomor);
  p.soal.forEach((s, idx) => {
    susunan.push({ tryout_id: tryoutId, soal_id: idSoalByKode.get(s.kode), nomor: idx + 1 });
  });
}
for (let i = 0; i < susunan.length; i += 110) {
  await api("tryout_soal", { method: "POST", body: JSON.stringify(susunan.slice(i, i + 110)) });
}
console.log(`Insert ${susunan.length} susunan tryout_soal.`);

// ---------- 6. Verifikasi ----------
for (const p of seed) {
  const tryoutId = idTryoutByNomor.get(p.nomor);
  const rows = await api(url("tryout_soal", { select: "nomor,soal_id", tryout_id: `eq.${tryoutId}`, order: "nomor.asc" }));
  const ids = rows.map((r) => r.soal_id);
  const kategori = await api(
    url("soal", { select: "kategori", id: `in.(${ids.join(",")})` }),
  );
  const hitung = { twk: 0, tiu: 0, tkp: 0 };
  for (const k of kategori) hitung[k.kategori] += 1;
  console.log(
    `Paket ${p.nomor} (${p.gratis ? "gratis" : "premium"}): ${rows.length} soal — TWK ${hitung.twk}, TIU ${hitung.tiu}, TKP ${hitung.tkp}`,
  );
}
console.log("Selesai seed data dummy.");
