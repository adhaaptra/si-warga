import { Tautan } from "@/components/ui/Tautan";
import { kelasTombol } from "@/components/ui/Tombol";
import { angka } from "@/lib/format";

export interface Letak {
  hal: number;
  maks: number;
  total: number;
  per: number;
}

/** Nomor halaman di luar jangkauan digeser ke yang terdekat. */
export function letakHalaman(total: number, halDiminta: unknown, per: number): Letak {
  const maks = Math.max(1, Math.ceil(total / per));
  const hal = Math.min(maks, Math.max(1, Math.trunc(Number(halDiminta)) || 1));
  return { hal, maks, total, per };
}

/** Mengambil satu halaman dari daftar yang sudah ada di memori. */
export function potong<T>(daftar: readonly T[], halDiminta: unknown, per: number): Letak & { tampak: T[] } {
  const letak = letakHalaman(daftar.length, halDiminta, per);
  return { ...letak, tampak: daftar.slice((letak.hal - 1) * per, letak.hal * per) };
}

/** Nomor yang ditampilkan: awal, akhir, dan sekitar halaman kini. null berarti elipsis. */
function nomorTampil(hal: number, maks: number): (number | null)[] {
  const penting = maks <= 5 ? Array.from({ length: maks }, (_, i) => i + 1) : [1, hal - 1, hal, hal + 1, maks];
  if (maks > 5 && hal <= 2) penting.push(2, 3);
  if (maks > 5 && hal >= maks - 1) penting.push(maks - 2, maks - 1);
  const urut = [...new Set(penting)].filter((n) => n >= 1 && n <= maks).sort((a, b) => a - b);
  return urut.flatMap((n, i) => (i > 0 && n - urut[i - 1] > 1 ? [null, n] : [n]));
}

interface HalamanProps {
  potongan: Letak;
  /** "KK", "data di Blok A" */
  satuan: string;
  tautan: (hal: number) => string;
}

export function Halaman({ potongan: { hal, maks, total, per }, satuan, tautan }: HalamanProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-[12px] px-[16px] py-[14px]">
      <p className="teks-kecil text-teks-2">
        Menampilkan {angka((hal - 1) * per + 1)}–{angka(Math.min(hal * per, total))} dari {angka(total)} {satuan}
      </p>
      {maks > 1 && (
        <nav aria-label="Halaman" className="flex flex-wrap items-center gap-[8px]">
          <Langkah ke={hal - 1} aktif={hal > 1} tautan={tautan}>
            Sebelumnya
          </Langkah>
          {nomorTampil(hal, maks).map((n, i) =>
            n === null ? (
              <span key={`e${i}`} className="w-[36px] text-center text-teks-2">
                …
              </span>
            ) : (
              <Tautan
                key={n}
                href={tautan(n)}
                aria-label={`Halaman ${n}`}
                aria-current={n === hal ? "page" : undefined}
                className="teks-tebal flex h-[36px] min-w-[36px] items-center justify-center rounded-[8px] text-teks-2 hover:bg-hijau-muda aria-[current=page]:bg-hijau-buku aria-[current=page]:text-teks-terang"
              >
                {n}
              </Tautan>
            ),
          )}
          <Langkah ke={hal + 1} aktif={hal < maks} tautan={tautan}>
            Berikutnya
          </Langkah>
        </nav>
      )}
    </div>
  );
}

interface LangkahProps {
  ke: number;
  aktif: boolean;
  tautan: (hal: number) => string;
  children: string;
}

function Langkah({ ke, aktif, tautan, children }: LangkahProps) {
  if (!aktif) return <span className={`${kelasTombol("sekunder")} pointer-events-none opacity-50`}>{children}</span>;
  return (
    <Tautan href={tautan(ke)} className={kelasTombol("sekunder")}>
      {children}
    </Tautan>
  );
}
