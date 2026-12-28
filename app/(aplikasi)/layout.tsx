import { BilahAtas } from "@/components/kerangka/BilahAtas";
import { BilahTab } from "@/components/kerangka/BilahTab";
import { MenuSamping } from "@/components/kerangka/MenuSamping";
import { PenjagaSesi } from "@/components/kerangka/PenjagaSesi";
import { wajibMasuk } from "@/lib/akses";

/**
 * Kerangka per peran. Layout tidak dirender ulang saat berpindah halaman,
 * jadi hak akses diperiksa wajibPeran() di tiap halaman, bukan di sini.
 */
export default async function KerangkaAplikasi({ children }: LayoutProps<"/">) {
  const pengguna = await wajibMasuk();
  return (
    <div className="flex min-h-dvh flex-col lebar:flex-row">
      <MenuSamping pengguna={pengguna} />
      <BilahAtas pengguna={pengguna} />
      <main className="@container/isi flex min-w-0 flex-1 flex-col gap-[16px] px-[20px] pt-[24px] pb-[24px] lebar:gap-[24px] lebar:px-[40px] lebar:pt-[32px] lebar:pb-[40px]">
        {children}
      </main>
      {pengguna.peran === "Warga" && <BilahTab />}
      <PenjagaSesi />
    </div>
  );
}
