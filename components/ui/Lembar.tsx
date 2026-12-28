import type { ReactNode } from "react";

interface LembarProps {
  /** Teks kecil kapital di atas judul, misalnya "Lembar mutasi · Lahir". */
  kop: string;
  judul: string;
  sub?: string;
  /** Cap status di pojok kanan atas. */
  cap?: ReactNode;
  /** Tanpa garis ganda di bawah kepala lembar. */
  tanpaGaris?: boolean;
  className?: string;
  children: ReactNode;
}

/** Lembar kertas dengan garis ganda di bawah kepalanya. */
export function Lembar({ kop, judul, sub, cap, tanpaGaris, className = "", children }: LembarProps) {
  return (
    <article
      className={`rounded-[3px] border border-garis-kuat bg-permukaan px-[20px] py-[24px] tabel:px-[36px] tabel:py-[32px] ${className}`}
    >
      <div className={`flex items-center justify-between gap-[12px] ${cap ? "min-h-[24px]" : ""}`}>
        <p className="teks-cap text-hijau-buku">{kop}</p>
        {cap}
      </div>
      <h2 className="teks-h1 break-words">{judul}</h2>
      {sub && <p className="teks-kecil text-teks-2">{sub}</p>}
      {!tanpaGaris && <div className="mt-[18px] h-[5px] border-y border-garis-kuat" />}
      {children}
    </article>
  );
}

/** Baris "label – nilai" bergaris bawah. */
export function Rincian({ baris }: { baris: readonly (readonly [string, ReactNode])[] }) {
  return (
    <dl>
      {baris.map(([label, nilai]) => (
        <div
          key={label}
          className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-[16px] border-b border-garis py-[11px] tabel:grid-cols-[190px_minmax(0,1fr)]"
        >
          <dt className="text-teks-2">{label}</dt>
          <dd className="font-semibold break-words">{nilai}</dd>
        </div>
      ))}
    </dl>
  );
}
