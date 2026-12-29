"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { klaimEceranPending } from "@/lib/actions/aktivasi";
import { Button } from "@/components/ui-ext/Button";
import { Select } from "@/components/ui-ext/Select";

export type OpsiTryout = { nilai: string; label: string };

export function FormKlaimEceran({
  refId,
  opsi,
}: {
  refId: string;
  opsi: OpsiTryout[];
}) {
  const router = useRouter();
  const [pilihan, setPilihan] = useState(opsi[0]?.nilai ?? "");
  const [pesan, setPesan] = useState<{ ok: boolean; teks: string } | null>(null);
  const [pending, startTransition] = useTransition();

  function kirim(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || !pilihan) return;
    setPesan(null);
    startTransition(async () => {
      const hasil = await klaimEceranPending(refId, pilihan);
      setPesan({ ok: hasil.ok, teks: hasil.pesan });
      if (hasil.ok) router.refresh();
    });
  }

  return (
    <form onSubmit={kirim} className="flex flex-col gap-3">
      <Select
        label="Pilih tryout untuk paket ini"
        name={`tryout-${refId}`}
        value={pilihan}
        onChange={(event) => setPilihan(event.target.value)}
        opsi={opsi}
        disabled={pending}
      />
      {pesan ? (
        <p
          role={pesan.ok ? "status" : "alert"}
          className={`rounded-control px-3 py-2 text-sm ${
            pesan.ok
              ? "bg-success-50 text-success-700"
              : "bg-danger-50 text-danger-700"
          }`}
        >
          {pesan.teks}
        </p>
      ) : null}
      <div>
        <Button type="submit" loading={pending} disabled={pending || !pilihan}>
          {pending ? "Mengaktifkan…" : "Aktifkan tryout ini"}
        </Button>
      </div>
    </form>
  );
}
