"use client";

import { useState } from "react";
import { ubahPassword } from "@/lib/actions/profil";
import { Button } from "@/components/ui-ext/Button";
import { InputPassword } from "@/components/ui-ext/InputPassword";

export function FormUbahPassword() {
  const [lama, setLama] = useState("");
  const [baru, setBaru] = useState("");
  const [konfirmasi, setKonfirmasi] = useState("");
  const [menyimpan, setMenyimpan] = useState(false);
  const [pesan, setPesan] = useState<{
    tone: "success" | "danger";
    teks: string;
  } | null>(null);

  async function kirim(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (menyimpan) return;
    setPesan(null);

    if (!lama) {
      setPesan({ tone: "danger", teks: "Password lama wajib diisi." });
      return;
    }
    if (baru.length < 8) {
      setPesan({ tone: "danger", teks: "Password baru minimal 8 karakter." });
      return;
    }
    if (baru !== konfirmasi) {
      setPesan({
        tone: "danger",
        teks: "Konfirmasi password baru tidak sama.",
      });
      return;
    }

    setMenyimpan(true);
    try {
      const hasil = await ubahPassword({
        current: lama,
        baru,
        konfirmasi,
      });
      setMenyimpan(false);
      if (!hasil.ok) {
        setPesan({ tone: "danger", teks: hasil.pesan });
        return;
      }
      setLama("");
      setBaru("");
      setKonfirmasi("");
      setPesan({ tone: "success", teks: hasil.pesan });
    } catch {
      setMenyimpan(false);
      setPesan({
        tone: "danger",
        teks: "Koneksi bermasalah saat mengubah password. Coba lagi.",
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

      <InputPassword
        label="Password Lama"
        name="current"
        value={lama}
        onChange={(event) => setLama(event.target.value)}
        autoComplete="current-password"
        required
      />
      <InputPassword
        label="Password Baru"
        name="baru"
        value={baru}
        onChange={(event) => setBaru(event.target.value)}
        autoComplete="new-password"
        placeholder="Minimal 8 karakter"
        minLength={8}
        required
      />
      <InputPassword
        label="Konfirmasi Password Baru"
        name="konfirmasi"
        value={konfirmasi}
        onChange={(event) => setKonfirmasi(event.target.value)}
        autoComplete="new-password"
        minLength={8}
        required
      />

      <div>
        <Button type="submit" loading={menyimpan} disabled={menyimpan}>
          {menyimpan ? "Menyimpan…" : "Simpan Password Baru"}
        </Button>
      </div>
    </form>
  );
}
