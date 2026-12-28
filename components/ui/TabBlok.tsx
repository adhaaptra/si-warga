import type { ReactNode } from "react";
import { Tautan } from "@/components/ui/Tautan";
import { BLOK, type Blok } from "@/lib/data";

interface TabBlokProps {
  aktif: Blok | null;
  tautan: (blok: Blok | null) => string;
  /** Tabel yang disaring. */
  children: ReactNode;
}

/** Tab indeks blok: di sisi kiri tabel bila ruangnya cukup, selain itu di atasnya. */
export function TabBlok({ aktif, tautan, children }: TabBlokProps) {
  return (
    <div className="grid gap-[12px] @min-[1000px]/isi:grid-cols-[84px_minmax(0,1fr)] @min-[1000px]/isi:gap-0">
      <nav
        aria-label="Blok"
        className="flex flex-wrap gap-[6px] @min-[1000px]/isi:flex-col @min-[1000px]/isi:pt-[54px]"
      >
        {[null, ...BLOK].map((blok) => (
          <Tautan
            key={blok ?? "semua"}
            href={tautan(blok)}
            aria-current={blok === aktif ? "page" : undefined}
            className="flex h-[38px] items-center rounded-[8px] bg-hijau-muda px-[14px] text-teks-2 hover:text-hijau-buku aria-[current=page]:bg-permukaan aria-[current=page]:font-semibold aria-[current=page]:text-hijau-buku @min-[1000px]/isi:rounded-r-none"
          >
            {blok ? `Blok ${blok}` : "Semua"}
          </Tautan>
        ))}
      </nav>
      {children}
    </div>
  );
}
