import type { ReactNode } from "react";
import { Check, CircleAlert } from "lucide-react";

const GAYA = {
  sukses: "border-setuju bg-setuju-muda text-setuju",
  galat: "border-tolak bg-tolak-muda text-tolak",
  info: "border-hijau-buku bg-hijau-muda text-hijau-buku",
} as const;

export type JenisSpanduk = keyof typeof GAYA;

interface SpandukProps {
  jenis: JenisSpanduk;
  children: ReactNode;
}

export function Spanduk({ jenis, children }: SpandukProps) {
  const Ikon = jenis === "sukses" ? Check : CircleAlert;
  return (
    <div
      role={jenis === "galat" ? "alert" : "status"}
      className={`pesan teks-tebal flex gap-[10px] rounded-[10px] border px-[16px] py-[12px] ${GAYA[jenis]}`}
    >
      <Ikon size={18} className="mt-[1.5px] shrink-0" aria-hidden />
      <p className="min-w-0">{children}</p>
    </div>
  );
}
