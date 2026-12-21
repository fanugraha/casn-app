"use client";

import { useEffect, useRef } from "react";

export function RingkasanGalat({ pesan }: { pesan: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ref.current?.focus();
  }, [pesan]);

  return (
    <div
      ref={ref}
      role="alert"
      tabIndex={-1}
      className="rounded-control border border-danger-100 bg-danger-50 px-4 py-3 text-sm text-danger-700 outline-none"
    >
      <p className="font-semibold">Periksa kembali isianmu</p>
      <p className="mt-0.5">{pesan}</p>
    </div>
  );
}
