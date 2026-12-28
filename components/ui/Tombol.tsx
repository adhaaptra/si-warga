import type { ComponentProps } from "react";

const GAYA = {
  utama: "bg-hijau-buku px-[18px] text-teks-terang hover:bg-hijau-buku-tua",
  sekunder: "border border-garis-kuat bg-permukaan px-[18px] text-teks hover:bg-permukaan-2",
  setuju: "bg-setuju px-[18px] text-teks-terang hover:brightness-90",
  bahaya: "bg-tolak px-[18px] text-teks-terang hover:brightness-90",
  teks: "px-[6px] text-hijau-buku hover:underline",
} as const;

export type TipeTombol = keyof typeof GAYA;

/** Dipakai juga oleh tautan yang tampil sebagai tombol. */
export function kelasTombol(tipe: TipeTombol = "utama"): string {
  return `teks-tebal inline-flex cursor-pointer items-center justify-center gap-[8px] rounded-[8px] py-[10px] disabled:cursor-wait disabled:opacity-60 ${GAYA[tipe]}`;
}

interface TombolProps extends ComponentProps<"button"> {
  tipe?: TipeTombol;
}

export function Tombol({ tipe, className = "", ...sisa }: TombolProps) {
  return <button {...sisa} className={`${kelasTombol(tipe)} ${className}`} />;
}
