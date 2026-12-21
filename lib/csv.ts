export type BarisCsv = {
  nomor: number;
  nilai: Record<string, string>;
};

export type HasilParseCsv = {
  header: string[];
  baris: BarisCsv[];
};

function pisahBaris(teks: string): string[][] {
  const hasil: string[][] = [];
  let baris: string[] = [];
  let sel = "";
  let dalamKutip = false;
  const input = teks.replace(/^\uFEFF/, "");

  for (let i = 0; i < input.length; i += 1) {
    const karakter = input[i];
    if (dalamKutip) {
      if (karakter === '"') {
        if (input[i + 1] === '"') {
          sel += '"';
          i += 1;
        } else {
          dalamKutip = false;
        }
      } else {
        sel += karakter;
      }
      continue;
    }

    if (karakter === '"') {
      dalamKutip = true;
    } else if (karakter === ",") {
      baris.push(sel);
      sel = "";
    } else if (karakter === "\n" || karakter === "\r") {
      if (karakter === "\r" && input[i + 1] === "\n") i += 1;
      baris.push(sel);
      sel = "";
      if (baris.some((item) => item.trim() !== "")) hasil.push(baris);
      baris = [];
    } else {
      sel += karakter;
    }
  }

  if (sel !== "" || baris.length > 0) {
    baris.push(sel);
    if (baris.some((item) => item.trim() !== "")) hasil.push(baris);
  }

  return hasil;
}

export function parseCsv(teks: string): HasilParseCsv {
  const semua = pisahBaris(teks);
  if (semua.length === 0) return { header: [], baris: [] };

  const header = semua[0].map((item) => item.trim().toLowerCase());
  const baris = semua.slice(1).map((sel, indeks) => {
    const nilai: Record<string, string> = {};
    header.forEach((nama, kolom) => {
      nilai[nama] = (sel[kolom] ?? "").trim();
    });
    return { nomor: indeks + 2, nilai };
  });

  return { header, baris };
}
