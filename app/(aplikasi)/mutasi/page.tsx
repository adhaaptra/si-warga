import type { Metadata } from "next";
import { ajukanMutasi } from "./aksi";
import { bahanFormMutasi } from "./bahan";
import { FormMutasi } from "./FormMutasi";
import { TabMutasi, UbinJenis } from "./TabMutasi";
import { KepalaHalaman } from "@/components/ui/KepalaHalaman";
import { wajibPeran } from "@/lib/akses";
import { JENIS_MUTASI } from "@/lib/konstanta";

export const metadata: Metadata = { title: "Catat mutasi" };

export default async function CatatMutasi({ searchParams }: PageProps<"/mutasi">) {
  const { nama } = await wajibPeran(["Sekretaris RT"]);
  const { jenis: diminta } = await searchParams;
  const jenis = JENIS_MUTASI.find((j) => j === diminta) ?? "Lahir";
  return (
    <>
      <KepalaHalaman judul="Catat mutasi" sub="Data warga baru berubah setelah Ketua RT menyetujui mutasi.">
        <TabMutasi aktif="catat" />
      </KepalaHalaman>
      <UbinJenis aktif={jenis} />
      {/* key: formulir dikosongkan setiap jenisnya berganti. */}
      <FormMutasi
        key={jenis}
        aksi={ajukanMutasi.bind(null, jenis, null)}
        jenis={jenis}
        pencatat={nama}
        {...await bahanFormMutasi()}
      />
    </>
  );
}
