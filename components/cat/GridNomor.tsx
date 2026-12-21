import type { SoalSesi } from "@/lib/validation/cat";

export type JawabanPeserta = {
  opsiId: string | null;
  ragu: boolean;
};

export type GridNomorProps = {
  soal: SoalSesi[];
  indeks: number;
  jawaban: Record<string, JawabanPeserta>;
  onPilih: (indeks: number) => void;
};

export function GridNomor({ soal, indeks, jawaban, onPilih }: GridNomorProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="grid max-h-[420px] grid-cols-5 gap-2 overflow-y-auto overscroll-contain pr-1">
        {soal.map((s, i) => {
          const j = jawaban[s.soal_id] ?? { opsiId: null, ragu: false };
          const dijawab = j.opsiId !== null;
          const sekarang = i === indeks;

          let gaya =
            "border-neutral-200 bg-neutral-100 text-neutral-500 hover:border-brand-200 hover:bg-brand-50/40";
          if (sekarang) {
            gaya = "border-warning-600 bg-warning-600 text-white";
          } else if (dijawab) {
            gaya = "border-brand-200 bg-brand-50 text-brand-700";
          }

          return (
            <button
              key={s.soal_id}
              type="button"
              onClick={() => onPilih(i)}
              aria-current={sekarang ? "true" : undefined}
              aria-label={`Soal ${s.nomor}, ${dijawab ? "sudah dijawab" : "belum dijawab"}${j.ragu ? ", ditandai ragu" : ""}`}
              className={`relative flex aspect-square items-center justify-center rounded-lg border text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 ${gaya}`}
            >
              {s.nomor}
              {j.ragu ? (
                <span
                  aria-hidden
                  className="absolute -right-1 -top-1 size-3 rounded-full border border-background bg-gold-500"
                />
              ) : null}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-1.5 border-t border-neutral-100 pt-4 text-xs text-neutral-500">
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="inline-block size-3 rounded-full bg-warning-600" />
          Soal aktif
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden
            className="inline-block size-3 rounded-full border border-brand-200 bg-brand-50"
          />
          Terjawab
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden
            className="inline-block size-3 rounded-full border border-neutral-200 bg-neutral-100"
          />
          Belum dijawab
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="inline-block size-3 rounded-full bg-gold-500" />
          Ditandai ragu-ragu
        </span>
      </div>
    </div>
  );
}
