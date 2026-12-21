"use client";

import { useId, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  BUCKET_SOAL,
  MAKS_UKURAN_GAMBAR_BYTE,
  MIME_GAMBAR_DIIZINKAN,
  PREFIX_GAMBAR_SOAL,
  UMUR_SIGNED_URL_GAMBAR_DETIK,
} from "@/lib/gambar-soal";
import { Button } from "@/components/ui-ext/Button";

const EKSTENSI_MIME: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

export type PropsInputGambarSoal = {
  label: string;
  nama: string;
  nilai: string;
  previewUrl?: string | null;
  onChange: (nilai: string, previewUrl: string | null) => void;
  disabled?: boolean;
};

export function InputGambarSoal({
  label,
  nama,
  nilai,
  previewUrl,
  onChange,
  disabled = false,
}: PropsInputGambarSoal) {
  const idInput = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [mengunggah, setMengunggah] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);

  async function unggah(file: File) {
    if (mengunggah || disabled) return;
    setGalat(null);

    if (
      !(MIME_GAMBAR_DIIZINKAN as readonly string[]).includes(file.type)
    ) {
      setGalat("Format gambar harus PNG, JPG, atau WebP.");
      return;
    }
    if (file.size > MAKS_UKURAN_GAMBAR_BYTE) {
      setGalat("Ukuran gambar maksimal 5 MB.");
      return;
    }

    setMengunggah(true);
    try {
      const supabase = createClient();
      const ekstensi = EKSTENSI_MIME[file.type] ?? "png";
      const idAcak =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      const kunci = `${idAcak}.${ekstensi}`;

      const { error } = await supabase.storage
        .from(BUCKET_SOAL)
        .upload(kunci, file, {
          contentType: file.type,
          cacheControl: "3600",
          upsert: false,
        });

      if (error) {
        setGalat("Gagal mengunggah gambar. Pastikan kamu admin lalu coba lagi.");
        return;
      }

      const { data: signed } = await supabase.storage
        .from(BUCKET_SOAL)
        .createSignedUrl(kunci, UMUR_SIGNED_URL_GAMBAR_DETIK);

      onChange(
        `${PREFIX_GAMBAR_SOAL}${kunci}`,
        signed?.signedUrl ?? null,
      );
    } catch {
      setGalat("Koneksi bermasalah saat mengunggah gambar. Coba lagi.");
    } finally {
      setMengunggah(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-medium text-foreground">{label}</span>
      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={inputRef}
          id={idInput}
          name={nama}
          type="file"
          accept={MIME_GAMBAR_DIIZINKAN.join(",")}
          className="sr-only"
          disabled={disabled || mengunggah}
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void unggah(file);
          }}
        />
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => inputRef.current?.click()}
          loading={mengunggah}
          disabled={disabled || mengunggah}
        >
          {mengunggah ? "Mengunggah…" : nilai ? "Ganti gambar" : "Unggah gambar"}
        </Button>
        {nilai ? (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => {
              setGalat(null);
              onChange("", null);
            }}
            disabled={disabled || mengunggah}
          >
            Hapus gambar
          </Button>
        ) : null}
        <span className="text-xs text-neutral-500">
          PNG/JPG/WebP, maks 5 MB
        </span>
      </div>

      {previewUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={previewUrl}
          alt={`Pratinjau ${label}`}
          className="mt-1 max-h-44 w-auto max-w-full rounded-control border border-neutral-100 bg-white"
        />
      ) : nilai ? (
        <p className="text-xs text-neutral-500">
          Gambar tersimpan, tetapi pratinjau belum bisa dimuat.
        </p>
      ) : null}

      {galat ? (
        <p role="alert" className="text-sm text-danger-700">
          {galat}
        </p>
      ) : null}
    </div>
  );
}
