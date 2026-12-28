import type { Metadata } from "next";
import { simpanKK } from "../aksi";
import { FormKK } from "../FormKK";
import { KepalaHalaman } from "@/components/ui/KepalaHalaman";
import { wajibPeran } from "@/lib/akses";
import { jalurDaftar } from "@/lib/cari";

export const metadata: Metadata = { title: "Tambah KK" };

export default async function TambahKK() {
  await wajibPeran(["Sekretaris RT"]);
  return (
    <>
      <KepalaHalaman judul="Tambah kartu keluarga" />
      <FormKK batal={await jalurDaftar("kk")} aksi={simpanKK.bind(null, null)} />
    </>
  );
}
