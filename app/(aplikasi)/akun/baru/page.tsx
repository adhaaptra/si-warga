import type { Metadata } from "next";
import { FormAkun } from "../FormAkun";
import { KepalaHalaman } from "@/components/ui/KepalaHalaman";
import { wajibPeran } from "@/lib/akses";
import { urutNama } from "@/lib/data";
import { db } from "@/lib/db";
import { tglWib } from "@/lib/format";
import { samar } from "@/lib/samar";
import { calonAkun } from "@/lib/validasi/akun";
import { sekarang } from "@/lib/waktu";

export const metadata: Metadata = { title: "Tambah akun" };

export default async function TambahAkun() {
  await wajibPeran(["Ketua RT"]);
  const calon = await calonAkun(db, tglWib(await sekarang()));
  return (
    <>
      <KepalaHalaman judul="Tambah akun" sub="Satu akun untuk satu warga dewasa." />
      <FormAkun
        opsiWarga={calon
          .toSorted((a, b) => urutNama(a.nama_lengkap, b.nama_lengkap))
          .map((w) => ({ nilai: String(w.id_warga), label: `${w.nama_lengkap} · ${samar(w.kartu_keluarga.no_kk)}` }))}
      />
    </>
  );
}
