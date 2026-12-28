import type { ReactNode } from "react";

export interface Kolom<T> {
  judul: string;
  isi: (baris: T, urutan: number) => ReactNode;
  /** Kelas tambahan untuk sel isi. */
  gaya?: string;
  /** Rata kanan, untuk angka. */
  kanan?: boolean;
}

interface TabelProps<T> {
  id: string;
  kolom: readonly Kolom<T>[];
  baris: readonly T[];
  kunci: (baris: T) => number;
  /** Teks pengganti bila tidak ada baris. */
  kosong: string;
  /** Paginasi atau ringkasan di bawah baris terakhir. */
  kaki?: ReactNode;
  className?: string;
}

/**
 * Di bawah 820 px tiap baris menjadi kartu "label: nilai" (lihat .tabel di globals.css).
 * Peran ARIA ditulis eksplisit karena display:block menghapus peran bawaan elemen tabel.
 */
export function Tabel<T>({ id, kolom, baris, kunci, kosong, kaki, className = "" }: TabelProps<T>) {
  if (!baris.length) return <Kosong id={`${id}-kosong`}>{kosong}</Kosong>;
  return (
    <div className={`min-w-0 overflow-hidden rounded-[14px] border border-garis bg-permukaan ${className}`}>
      <table id={id} role="table" className="tabel">
        <thead role="rowgroup">
          <tr role="row">
            {kolom.map((k) => (
              <th key={k.judul} role="columnheader" scope="col" className={k.kanan ? "text-right" : ""}>
                {k.judul}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup">
          {baris.map((b, i) => (
            <tr key={kunci(b)} role="row">
              {kolom.map((k) => (
                <td key={k.judul} role="cell" data-label={k.judul} className={k.kanan ? "kanan" : ""}>
                  <div className={`min-w-0 ${k.gaya ?? ""}`}>{k.isi(b, i)}</div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {kaki}
    </div>
  );
}

export function Kosong({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <p id={id} className="rounded-[14px] border border-dashed border-garis-kuat p-[28px] text-center text-teks-2">
      {children}
    </p>
  );
}
