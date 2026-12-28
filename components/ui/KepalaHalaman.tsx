import type { ReactNode } from "react";
import { HapusKilat } from "@/components/ui/HapusKilat";
import { Spanduk } from "@/components/ui/Spanduk";
import { bacaKilat } from "@/lib/kilat";

interface KepalaHalamanProps {
  judul: string;
  sub?: string;
  /** Tombol atau saringan di sisi kanan. */
  children?: ReactNode;
}

/** Judul halaman, diikuti pesan sukses dari aksi sebelumnya bila ada. */
export async function KepalaHalaman({ judul, sub, children }: KepalaHalamanProps) {
  const kilat = await bacaKilat();
  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-[12px]">
        <div className="min-w-0">
          <h1 className="teks-h1 break-words">{judul}</h1>
          {sub && <p className="mt-[4px] text-teks-2">{sub}</p>}
        </div>
        {children}
      </header>
      {kilat && (
        <>
          <Spanduk jenis="sukses">{kilat}</Spanduk>
          <HapusKilat />
        </>
      )}
    </>
  );
}
