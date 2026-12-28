import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ajukanMutasi } from "../../aksi";
import { bahanFormMutasi } from "../../bahan";
import { FormMutasi } from "../../FormMutasi";
import { TabMutasi } from "../../TabMutasi";
import { KepalaHalaman } from "@/components/ui/KepalaHalaman";
import { Spanduk } from "@/components/ui/Spanduk";
import { wajibPeran } from "@/lib/akses";
import { mutasiUntukDiulang } from "@/lib/data";
import { db } from "@/lib/db";
import { tglDariDb } from "@/lib/format";
import type { JenisMutasi } from "@/lib/konstanta";
import { idDari } from "@/lib/validasi/umum";
import { isianDari } from "@/lib/validasi/warga";

export const metadata: Metadata = { title: "Pengajuan ulang mutasi" };

export default async function PengajuanUlang({ params }: PageProps<"/mutasi/[id]/ulang">) {
  const { nama } = await wajibPeran(["Sekretaris RT"]);
  const id = idDari((await params).id);
  const m = id && (await mutasiUntukDiulang(db, id));
  if (!m) redirect("/mutasi/riwayat");
  const jenis = m.jenis_mutasi as JenisMutasi;

  return (
    <>
      <KepalaHalaman judul="Catat mutasi" sub="Data warga baru berubah setelah Ketua RT menyetujui mutasi.">
        <TabMutasi aktif="catat" />
      </KepalaHalaman>
      <Spanduk jenis="info">
        {`Pengajuan ulang mutasi ${jenis.toLowerCase()} yang ditolak. Catatan Ketua RT: “${m.catatan_verifikasi ?? ""}”`}
      </Spanduk>
      <FormMutasi
        aksi={ajukanMutasi.bind(null, jenis, m.id_mutasi)}
        jenis={jenis}
        pencatat={nama}
        awal={{
          // Data warga hanya diperlukan formulir Lahir/Datang; NIK tidak dikirim untuk jenis lain.
          ...(jenis === "Lahir" || jenis === "Datang" ? isianDari(m.warga) : {}),
          id_warga: String(m.id_warga),
          tanggal_peristiwa: tglDariDb(m.tanggal_peristiwa),
          keterangan: m.keterangan,
        }}
        {...await bahanFormMutasi(m.warga.id_kk)}
      />
    </>
  );
}
