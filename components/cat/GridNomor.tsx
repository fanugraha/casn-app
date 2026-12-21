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
      <div className="grid grid-cols-8 gap-1.5 sm:grid-cols-10 lg:grid-cols-6">
        {soal.map((s, i) => {
          const j = jawaban[s.soal_id] ?? { opsiId: null, ragu: false };
          const dijawab = j.opsiId !== null;
          const sekarang = i === indeks;

          let gaya =
            "border-neutral-200 bg-background text-neutral-500 hover:border-brand-200 hover:bg-brand-50/40";
          if (j.ragu) {
            gaya = "border-warning-200 bg-warning-50 text-warning-700";
          } else if (dijawab) {
            gaya = "border-brand-600 bg-brand-600 text-white";
          }

          return (
            <button
              key={s.soal_id}
              type="button"
              onClick={() => onPilih(i)}
              aria-current={sekarang ? "true" : undefined}
              aria-label={`Soal ${s.nomor}, ${dijawab ? "sudah dijawab" : "belum dijawab"}${j.ragu ? ", ditandai ragu" : ""}`}
              className={`relative h-10 rounded-control border text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 ${gaya} ${
                sekarang ? "ring-2 ring-brand-500 ring-offset-2 ring-offset-background" : ""
              }`}
            >
              {s.nomor}
              {j.ragu ? (
                <span
                  aria-hidden
                  className="absolute right-1 top-1 size-1.5 rounded-full bg-warning-600"
                />
              ) : null}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-neutral-500">
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="size-2.5 rounded-full bg-brand-600" />
          Dijawab
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="size-2.5 rounded-full bg-warning-200" />
          Ragu-ragu
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="size-2.5 rounded-full border border-neutral-200 bg-background" />
          Belum
        </span>
      </div>
    </div>
  );
}
