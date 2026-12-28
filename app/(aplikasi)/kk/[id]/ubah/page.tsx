import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { simpanKK } from "../../aksi";
import { FormKK } from "../../FormKK";
import { KepalaHalaman } from "@/components/ui/KepalaHalaman";
import { wajibPeran } from "@/lib/akses";
import { jalurDaftar } from "@/lib/cari";
import { db } from "@/lib/db";
import { idDari } from "@/lib/validasi/umum";

export const metadata: Metadata = { title: "Ubah KK" };

export default async function UbahKK({ params }: PageProps<"/kk/[id]/ubah">) {
  await wajibPeran(["Sekretaris RT"]);
  const id_kk = idDari((await params).id);
  const kk = id_kk && (await db.kartu_keluarga.findUnique({ where: { id_kk } }));
  if (!kk) notFound();
  const { no_kk, alamat, nomor_rumah, status_kk } = kk;
  return (
    <>
      <KepalaHalaman judul="Ubah kartu keluarga" />
      <FormKK
        aksi={simpanKK.bind(null, kk.id_kk)}
        batal={await jalurDaftar("kk")}
        awal={{ no_kk, alamat, nomor_rumah, status_kk }}
      />
    </>
  );
}
