"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import {
  ArrowLeftRight, ChartColumn, Clock, ContactRound, FilePen,
  LayoutDashboard, ScrollText, Stamp, UserCog, Users,
} from "lucide-react";
import { Tautan } from "@/components/ui/Tautan";
import type { ItemMenu } from "@/lib/akses";

const IKON = {
  dasbor: LayoutDashboard,
  kk: ContactRound,
  warga: Users,
  mutasi: ArrowLeftRight,
  pengajuan: FilePen,
  laporan: ChartColumn,
  verifikasi: Stamp,
  akun: UserCog,
  log: ScrollText,
  status: Clock,
} as const;

export type NamaIkon = keyof typeof IKON;

const GAYA = {
  samping:
    "flex h-[46px] shrink-0 items-center gap-[12px] rounded-l-[10px] pl-[16px] text-teks-terang-2 hover:text-teks-terang aria-[current=page]:bg-latar aria-[current=page]:font-semibold aria-[current=page]:text-teks aria-[current=page]:[&>svg]:text-hijau-buku",
  mendatar:
    "flex shrink-0 items-center gap-[8px] rounded-[8px] px-[12px] py-[9px] whitespace-nowrap text-teks-terang-2 aria-[current=page]:bg-latar aria-[current=page]:font-semibold aria-[current=page]:text-teks aria-[current=page]:[&>svg]:text-hijau-buku",
  tab: "group teks-kecil flex min-w-0 flex-1 flex-col items-center gap-[4px] text-teks-2 aria-[current=page]:font-semibold aria-[current=page]:text-hijau-buku",
} as const;

interface TautanMenuProps {
  item: ItemMenu;
  gaya: keyof typeof GAYA;
}

export function TautanMenu({ item, gaya }: TautanMenuProps) {
  const jalur = usePathname();
  const aktif = jalur === item.href || jalur.startsWith(`${item.href}/`);
  const ref = useRef<HTMLAnchorElement>(null);
  // Menu mendatar bisa lebih lebar dari layar ponsel; item aktif digulir ke tempat yang terlihat.
  useEffect(() => {
    if (aktif && gaya === "mendatar") ref.current?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [aktif, gaya]);
  const Ikon = IKON[item.ikon];
  const ikon = <Ikon size={20} aria-hidden className="shrink-0" />;
  return (
    <Tautan ref={ref} href={item.href} aria-current={aktif ? "page" : undefined} className={GAYA[gaya]}>
      {gaya === "tab" ? (
        <span className="rounded-full px-[18px] py-[5px] group-aria-[current=page]:bg-hijau-muda">{ikon}</span>
      ) : (
        ikon
      )}
      {gaya === "tab" ? (item.singkat ?? item.label) : item.label}
    </Tautan>
  );
}
