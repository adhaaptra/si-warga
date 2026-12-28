import { Baby, HousePlus, Truck, UserMinus } from "lucide-react";
import { Tautan } from "@/components/ui/Tautan";
import type { JenisMutasi } from "@/lib/konstanta";

export const IKON_MUTASI = { Lahir: Baby, Datang: HousePlus, Pindah: Truck, Meninggal: UserMinus } as const;

const KETERANGAN = {
  Lahir: "Warga baru dari kelahiran",
  Datang: "Pindahan dari luar RT",
  Pindah: "Keluar dari RT 07",
  Meninggal: "Warga yang wafat",
} as const;

export function TabMutasi({ aktif }: { aktif: "catat" | "riwayat" }) {
  const tab = [
    ["catat", "/mutasi", "Catat mutasi"],
    ["riwayat", "/mutasi/riwayat", "Riwayat mutasi"],
  ] as const;
  return (
    <nav aria-label="Bagian mutasi" className="flex rounded-[10px] bg-hijau-muda p-[4px]">
      {tab.map(([kunci, href, label]) => (
        <Tautan
          key={kunci}
          href={href}
          aria-current={kunci === aktif ? "page" : undefined}
          className="rounded-[7px] px-[16px] py-[8px] text-teks-2 aria-[current=page]:bg-permukaan aria-[current=page]:font-semibold aria-[current=page]:text-teks"
        >
          {label}
        </Tautan>
      ))}
    </nav>
  );
}

export function UbinJenis({ aktif }: { aktif: JenisMutasi }) {
  return (
    <nav aria-label="Jenis mutasi" className="grid gap-[16px] @min-[480px]/isi:grid-cols-2 @min-[960px]/isi:grid-cols-4">
      {(Object.keys(IKON_MUTASI) as JenisMutasi[]).map((jenis) => (
        <Tautan
          key={jenis}
          href={`/mutasi?jenis=${jenis}`}
          aria-current={jenis === aktif ? "page" : undefined}
          className="group flex items-center gap-[14px] rounded-[12px] border border-garis bg-permukaan px-[18px] py-[16px] hover:border-hijau-buku aria-[current=page]:border-hijau-buku aria-[current=page]:bg-hijau-muda aria-[current=page]:shadow-[inset_0_0_0_1px_var(--color-hijau-buku)]"
        >
          <BulatanIkon jenis={jenis} />
          <span>
            <span className="teks-tebal block">{jenis}</span>
            <span className="teks-kecil text-teks-2">{KETERANGAN[jenis]}</span>
          </span>
        </Tautan>
      ))}
    </nav>
  );
}

/** Ikon jenis mutasi; warnanya mengikuti tautan induk (group) yang sedang dipilih. */
export function BulatanIkon({ jenis, kecil }: { jenis: JenisMutasi; kecil?: boolean }) {
  const Ikon = IKON_MUTASI[jenis];
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-full bg-latar text-teks-2 group-aria-[current=page]:bg-hijau-buku group-aria-[current=page]:text-teks-terang ${kecil ? "size-[36px]" : "size-[40px]"}`}
    >
      <Ikon size={kecil ? 18 : 20} aria-hidden />
    </span>
  );
}
