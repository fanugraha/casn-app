"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { simpanNama } from "@/lib/actions/profil";
import { Button } from "@/components/ui-ext/Button";
import { Input } from "@/components/ui-ext/Input";

export function FormProfil({
  namaAwal,
  email,
}: {
  namaAwal: string;
  email: string;
}) {
  const router = useRouter();
  const [nama, setNama] = useState(namaAwal);
  const [menyimpan, setMenyimpan] = useState(false);
  const [pesan, setPesan] = useState<{
    tone: "success" | "danger";
    teks: string;
  } | null>(null);

  async function kirim(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (menyimpan) return;
    setPesan(null);
    if (nama.trim().length < 2) {
      setPesan({ tone: "danger", teks: "Nama minimal 2 karakter." });
      return;
    }
    setMenyimpan(true);
    try {
      const hasil = await simpanNama({ nama });
      setMenyimpan(false);
      if (!hasil.ok) {
        setPesan({ tone: "danger", teks: hasil.pesan });
        return;
      }
      if (hasil.nama) setNama(hasil.nama);
      setPesan({ tone: "success", teks: hasil.pesan });
      router.refresh();
    } catch {
      setMenyimpan(false);
      setPesan({
        tone: "danger",
        teks: "Koneksi bermasalah saat menyimpan profil. Coba lagi.",
      });
    }
  }

  return (
    <form onSubmit={kirim} className="flex flex-col gap-4" noValidate>
      {pesan ? (
        <p
          role={pesan.tone === "danger" ? "alert" : "status"}
          className={`rounded-lg px-4 py-3 text-sm ${
            pesan.tone === "success"
              ? "bg-success-50 text-success-700"
              : "bg-danger-50 text-danger-700"
          }`}
        >
          {pesan.teks}
        </p>
      ) : null}

      <div className="flex flex-col gap-1.5">
        <Input
          label="Email"
          name="email"
          type="email"
          value={email}
          disabled
          readOnly
        />
        <p className="text-xs text-neutral-400">Email tidak dapat diubah.</p>
      </div>

      <Input
        label="Nama"
        name="nama"
        type="text"
        value={nama}
        onChange={(event) => setNama(event.target.value)}
        autoComplete="name"
        required
      />

      <div>
        <Button type="submit" loading={menyimpan} disabled={menyimpan}>
          {menyimpan ? "Menyimpan…" : "Simpan Perubahan"}
        </Button>
      </div>
    </form>
  );
}
