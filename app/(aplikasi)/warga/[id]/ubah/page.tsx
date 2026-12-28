import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { simpanWarga } from "../../aksi";
import { FormWarga } from "../../FormWarga";
import { KepalaHalaman } from "@/components/ui/KepalaHalaman";
import { wajibPeran } from "@/lib/akses";
import { jalurDaftar } from "@/lib/cari";
import { pilihanKK } from "@/lib/data";
import { db } from "@/lib/db";
import { tglWib } from "@/lib/format";
import { idDari } from "@/lib/validasi/umum";
import { isianDari } from "@/lib/validasi/warga";
import { sekarang } from "@/lib/waktu";

export const metadata: Metadata = { title: "Ubah data warga" };

export default async function UbahWarga({ params }: PageProps<"/warga/[id]/ubah">) {
  await wajibPeran(["Sekretaris RT"]);
  const id_warga = idDari((await params).id);
  const w = id_warga && (await db.warga.findUnique({ where: { id_warga } }));
  if (!w) notFound();
  return (
    <>
      <KepalaHalaman
        judul="Ubah data warga"
        sub="Status warga hanya berubah melalui mutasi yang disetujui Ketua RT."
      />
      <FormWarga
        aksi={simpanWarga.bind(null, w.id_warga)}
        batal={await jalurDaftar("warga")}
        awal={isianDari(w)}
        nikBoleh={!w.nik}
        opsiKK={await pilihanKK(w.id_kk)}
        hariIni={tglWib(await sekarang())}
      />
    </>
  );
}
