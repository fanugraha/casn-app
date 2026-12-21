"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui-ext/Button";
import { Input } from "@/components/ui-ext/Input";
import { Select } from "@/components/ui-ext/Select";
import { Textarea } from "@/components/ui-ext/Textarea";
import { Toast } from "@/components/ui-ext/Toast";
import { RingkasanGalat } from "@/components/ui-ext/RingkasanGalat";

export function FormKontak() {
  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [topik, setTopik] = useState("umum");
  const [pesan, setPesan] = useState("");
  const [galat, setGalat] = useState<string | null>(null);
  const [mengirim, setMengirim] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  function kirim(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setGalat(null);

    if (!nama.trim() || nama.trim().length < 2) {
      setGalat("Nama wajib diisi minimal 2 karakter.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setGalat("Masukkan email yang valid agar kami bisa membalas.");
      return;
    }
    if (pesan.trim().length < 10) {
      setGalat("Pesan terlalu singkat. Tuliskan minimal 10 karakter.");
      return;
    }

    setMengirim(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setMengirim(false);
      setNama("");
      setEmail("");
      setTopik("umum");
      setPesan("");
      setToast("Pesan terkirim (contoh UI). Kami balas melalui email.");
      timerRef.current = setTimeout(() => setToast(null), 3500);
    }, 500);
  }

  const galatNama = galat?.startsWith("Nama") ? galat : undefined;
  const galatEmail =
    galat?.startsWith("Masukkan email") || galat?.startsWith("Email")
      ? galat
      : undefined;
  const galatPesan = galat?.startsWith("Pesan") ? galat : undefined;

  return (
    <form onSubmit={kirim} className="flex flex-col gap-4" noValidate>
      {toast ? <Toast pesan={toast} tone="success" /> : null}
      {galat ? <RingkasanGalat key={galat} pesan={galat} /> : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Nama"
          name="nama"
          value={nama}
          onChange={(event) => setNama(event.target.value)}
          placeholder="Nama kamu"
          autoComplete="name"
          pesanError={galatNama}
        />
        <Input
          label="Email"
          name="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="nama@email.com"
          autoComplete="email"
          pesanError={galatEmail}
        />
      </div>

      <Select
        label="Topik"
        name="topik"
        value={topik}
        onChange={(event) => setTopik(event.target.value)}
        opsi={[
          { nilai: "umum", label: "Pertanyaan umum" },
          { nilai: "pembayaran", label: "Pembayaran / aktivasi premium" },
          { nilai: "refund", label: "Refund" },
          { nilai: "teknis", label: "Kendala teknis" },
          { nilai: "konten", label: "Laporan konten soal" },
        ]}
      />

      <Textarea
        label="Pesan"
        name="pesan"
        value={pesan}
        onChange={(event) => setPesan(event.target.value)}
        rows={6}
        placeholder="Tuliskan pertanyaan atau kendalamu. Sertakan Ref ID bila terkait pembayaran."
        pesanError={galatPesan}
      />

      <div className="flex justify-end">
        <Button type="submit" loading={mengirim} disabled={mengirim}>
          {mengirim ? "Mengirim…" : "Kirim pesan"}
        </Button>
      </div>
    </form>
  );
}
