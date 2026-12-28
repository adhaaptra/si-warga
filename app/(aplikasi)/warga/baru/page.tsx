import type { Metadata } from "next";
import { simpanWarga } from "../aksi";
import { FormWarga } from "../FormWarga";
import { KepalaHalaman } from "@/components/ui/KepalaHalaman";
import { wajibPeran } from "@/lib/akses";
import { jalurDaftar } from "@/lib/cari";
import { pilihanKK } from "@/lib/data";
import { tglWib } from "@/lib/format";
import { sekarang } from "@/lib/waktu";

export const metadata: Metadata = { title: "Tambah data awal" };

export default async function TambahWarga() {
  await wajibPeran(["Sekretaris RT"]);
  return (
    <>
      <KepalaHalaman
        judul="Tambah data awal warga"
        sub="Untuk warga yang sudah tinggal sebelum SI Warga digunakan. Warga baru dicatat melalui menu Mutasi."
      />
      <FormWarga
        aksi={simpanWarga.bind(null, null)}
        batal={await jalurDaftar("warga")}
        opsiKK={await pilihanKK()}
        hariIni={tglWib(await sekarang())}
      />
    </>
  );
}
