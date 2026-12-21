"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  type KategoriSoal,
  type LevelSoal,
  type OpsiContoh,
  type StatusSoal,
} from "@/lib/data-contoh";
import { Badge } from "@/components/ui-ext/Badge";
import { Button } from "@/components/ui-ext/Button";
import { Card } from "@/components/ui-ext/Card";
import { Input } from "@/components/ui-ext/Input";
import { Select } from "@/components/ui-ext/Select";
import { Textarea } from "@/components/ui-ext/Textarea";
import { Toast } from "@/components/ui-ext/Toast";
import { RingkasanGalat } from "@/components/ui-ext/RingkasanGalat";
import { InputGambarSoal } from "@/components/admin/InputGambarSoal";
import { formatTanggalWaktu } from "@/lib/format";
import { simpanSoal } from "@/lib/actions/soal";

const LABEL_OPSI = ["A", "B", "C", "D", "E"] as const;

export type NilaiFormSoal = {
  id?: string;
  kategori: KategoriSoal;
  level: LevelSoal;
  status: StatusSoal;
  subTopik: string;
  pertanyaan: string;
  gambarUrl: string;
  gambarPreviewUrl?: string | null;
  pembahasan: string;
  updatedAt?: string;
  opsi: OpsiContoh[];
};

export function FormSoal({
  mode,
  awal,
}: {
  mode: "baru" | "edit";
  awal: NilaiFormSoal;
}) {
  const router = useRouter();
  const [kategori, setKategori] = useState<KategoriSoal>(awal.kategori);
  const [level, setLevel] = useState<LevelSoal>(awal.level);
  const [status, setStatus] = useState<StatusSoal>(awal.status);
  const [subTopik, setSubTopik] = useState(awal.subTopik);
  const [pertanyaan, setPertanyaan] = useState(awal.pertanyaan);
  const [gambarUrl, setGambarUrl] = useState(awal.gambarUrl);
  const [gambarPreviewUrl, setGambarPreviewUrl] = useState<string | null>(
    awal.gambarPreviewUrl ?? null,
  );
  const [pembahasan, setPembahasan] = useState(awal.pembahasan);
  const [opsi, setOpsi] = useState<OpsiContoh[]>(awal.opsi);
  const [galat, setGalat] = useState<string | null>(null);
  const [menyimpan, setMenyimpan] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  function ubahKategori(nilai: KategoriSoal) {
    setKategori(nilai);
    setOpsi((sebelumnya) =>
      sebelumnya.map((item, indeks) => ({
        ...item,
        nilai:
          nilai === "tkp"
            ? Math.max(1, Math.min(5, item.nilai || indeks + 1))
            : indeks === 0 && !sebelumnya.some((o) => o.nilai === 5)
              ? 5
              : item.nilai === 5
                ? 5
                : 0,
      })),
    );
  }

  function ubahOpsi(indeks: number, perubahan: Partial<OpsiContoh>) {
    setOpsi((sebelumnya) =>
      sebelumnya.map((item, i) => (i === indeks ? { ...item, ...perubahan } : item)),
    );
  }

  async function kirim(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (menyimpan) return;
    setGalat(null);

    if (!pertanyaan.trim() && !gambarUrl.trim()) {
      setGalat("Pertanyaan atau gambar soal wajib diisi.");
      return;
    }
    if (opsi.some((item) => !item.teks.trim() && !(item.gambarUrl ?? "").trim())) {
      setGalat("Setiap opsi A–E wajib berisi teks atau gambar.");
      return;
    }

    const nilai = opsi.map((item) => item.nilai);
    if (kategori === "tkp") {
      if (nilai.some((n) => n < 1 || n > 5)) {
        setGalat("Untuk TKP, semua opsi harus bernilai 1–5.");
        return;
      }
    } else {
      const jumlahBenar = nilai.filter((n) => n === 5).length;
      if (jumlahBenar !== 1 || nilai.some((n) => n !== 0 && n !== 5)) {
        setGalat("Untuk TWK/TIU, tepat satu opsi bernilai 5 dan sisanya 0.");
        return;
      }
    }

    setMenyimpan(true);
    try {
      const hasil = await simpanSoal({
        id: awal.id,
        kategori,
        level,
        status,
        subTopik,
        pertanyaan,
        gambarUrl,
        pembahasan,
        updatedAt: awal.updatedAt,
        opsi: opsi.map((item) => ({
          label: item.label,
          teks: item.teks,
          nilai: item.nilai,
          gambarUrl: item.gambarUrl ?? "",
        })),
      });
      if (!hasil.ok) {
        setMenyimpan(false);
        setGalat(hasil.pesan);
        return;
      }

      setMenyimpan(false);
      if (timerRef.current) clearTimeout(timerRef.current);
      setToast(hasil.pesan);
      if (mode === "baru") {
        timerRef.current = setTimeout(() => {
          router.push("/admin/soal");
          router.refresh();
        }, 500);
      } else {
        router.refresh();
        timerRef.current = setTimeout(() => setToast(null), 3000);
      }
    } catch {
      setMenyimpan(false);
      setGalat("Koneksi bermasalah saat menyimpan soal. Coba lagi.");
    }
  }

  return (
    <form onSubmit={kirim} className="flex flex-col gap-5" noValidate>
      {toast ? <Toast pesan={toast} tone="success" /> : null}

      {galat ? <RingkasanGalat key={galat} pesan={galat} /> : null}

      {mode === "edit" ? (
        <div className="flex flex-col gap-1 rounded-control border border-brand-100 bg-brand-50/50 px-4 py-3 text-sm">
          <p className="text-brand-700">
            Terakhir diubah{" "}
            <strong>{formatTanggalWaktu(awal.updatedAt ?? "")}</strong>.
          </p>
          <p className="text-xs text-neutral-500">
            Jika admin lain mengubah soal ini lebih dulu, penyimpanan akan ditolak
            dan kamu diminta memuat ulang halaman.
          </p>
        </div>
      ) : null}

      <Card className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-foreground">
            Informasi soal
          </h2>
          <Badge tone="neutral">{mode === "baru" ? "Soal baru" : "Edit soal"}</Badge>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Select
            label="Kategori"
            name="kategori"
            value={kategori}
            onChange={(event) =>
              ubahKategori(event.target.value as KategoriSoal)
            }
            opsi={[
              { nilai: "twk", label: "TWK" },
              { nilai: "tiu", label: "TIU" },
              { nilai: "tkp", label: "TKP" },
            ]}
          />
          <Select
            label="Level kesulitan"
            name="level"
            value={level}
            onChange={(event) => setLevel(event.target.value as LevelSoal)}
            opsi={[
              { nilai: "mudah", label: "Mudah" },
              { nilai: "sedang", label: "Sedang" },
              { nilai: "sulit", label: "Sulit" },
            ]}
          />
          <Select
            label="Status soal"
            name="status"
            value={status}
            onChange={(event) => setStatus(event.target.value as StatusSoal)}
            opsi={[
              { nilai: "draf", label: "Draf" },
              { nilai: "review", label: "Review" },
              { nilai: "siap", label: "Siap dipakai" },
              { nilai: "arsip", label: "Arsip" },
            ]}
          />
        </div>

        <Input
          label="Sub topik"
          name="subTopik"
          value={subTopik}
          onChange={(event) => setSubTopik(event.target.value)}
          placeholder="Mis. deret angka, silogisme"
        />

        <p className="rounded-control border border-brand-100 bg-brand-50/40 px-3 py-2 text-xs text-neutral-500">
          Hanya soal berstatus <strong className="text-brand-700">Siap</strong>{" "}
          yang bisa dipilih ke paket tryout. Soal berstatus Draf/Review tetap
          tersimpan di bank soal tetapi belum bisa dipakai.
        </p>

        <Textarea
          label="Pertanyaan"
          name="pertanyaan"
          value={pertanyaan}
          onChange={(event) => setPertanyaan(event.target.value)}
          rows={5}
          placeholder="Tulis teks pertanyaan di sini (atau unggah gambar saja)…"
          pesanError={galat?.startsWith("Pertanyaan") ? galat : undefined}
        />

        <div className="flex flex-col gap-1.5">
          <InputGambarSoal
            label="Gambar soal (opsional)"
            nama="gambar-soal"
            nilai={gambarUrl}
            previewUrl={gambarPreviewUrl}
            onChange={(nilai, preview) => {
              setGambarUrl(nilai);
              setGambarPreviewUrl(preview);
            }}
            disabled={menyimpan}
          />
          <p className="text-xs text-neutral-500">
            Gambar diunggah ke Storage privat bucket <code>soal</code>, lalu
            peserta melihatnya lewat signed URL.
          </p>
        </div>

      </Card>

      <Card className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-foreground">
            Opsi jawaban
          </h2>
          <p className="text-xs text-neutral-500">
            {kategori === "tkp"
              ? "TKP: setiap opsi bernilai 1–5."
              : "TWK/TIU: tepat satu opsi bernilai 5, sisanya 0."}
          </p>
        </div>

        <div className="flex flex-col gap-3">
          {opsi.map((item, indeks) => {
            const label = LABEL_OPSI[indeks] ?? item.label;
            return (
              <div
                key={item.id}
                className="grid gap-3 rounded-control border border-neutral-100 bg-brand-50/20 p-3 sm:grid-cols-[minmax(0,1fr)_140px]"
              >
                <Input
                  label={`Teks opsi ${label}`}
                  name={`opsi-${label}`}
                  value={item.teks}
                  onChange={(event) =>
                    ubahOpsi(indeks, { teks: event.target.value })
                  }
                  placeholder={`Teks jawaban ${label} (atau unggah gambar)`}
                />
                <Select
                  label={`Nilai ${label}`}
                  name={`nilai-${label}`}
                  value={String(item.nilai)}
                  onChange={(event) =>
                    ubahOpsi(indeks, { nilai: Number(event.target.value) })
                  }
                  opsi={
                    kategori === "tkp"
                      ? [1, 2, 3, 4, 5].map((n) => ({
                          nilai: String(n),
                          label: String(n),
                        }))
                      : [
                          { nilai: "0", label: "0" },
                          { nilai: "5", label: "5 (benar)" },
                        ]
                  }
                />
                <div className="sm:col-span-2">
                  <InputGambarSoal
                    label={`Gambar opsi ${label} (opsional)`}
                    nama={`gambar-opsi-${label}`}
                    nilai={item.gambarUrl ?? ""}
                    previewUrl={item.gambarPreviewUrl ?? null}
                    onChange={(nilai, preview) =>
                      ubahOpsi(indeks, {
                        gambarUrl: nilai,
                        gambarPreviewUrl: preview,
                      })
                    }
                    disabled={menyimpan}
                  />
                </div>
              </div>
            );
          })}
        </div>

      </Card>

      <Card className="flex flex-col gap-4">
        <h2 className="text-base font-semibold text-foreground">Pembahasan</h2>
        <Textarea
          label="Teks pembahasan"
          name="pembahasan"
          value={pembahasan}
          onChange={(event) => setPembahasan(event.target.value)}
          rows={5}
          placeholder="Jelaskan alasan jawaban benar…"
        />
        <p className="text-xs text-neutral-500">
          Pembahasan dirender sebagai teks tersanitasi (tanpa HTML mentah).
        </p>
      </Card>

      <div className="flex flex-wrap items-center justify-end gap-2">
        <Button
          type="button"
          variant="secondary"
          onClick={() => router.push("/admin/soal")}
          disabled={menyimpan}
        >
          Batal
        </Button>
        <Button type="submit" loading={menyimpan} disabled={menyimpan}>
          {menyimpan ? "Menyimpan…" : "Simpan soal"}
        </Button>
      </div>
    </form>
  );
}
