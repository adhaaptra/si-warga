import type { Metadata } from "next";
import { TabMutasi } from "../TabMutasi";
import { CapStatus, type StatusCap } from "@/components/ui/CapStatus";
import { KepalaHalaman } from "@/components/ui/KepalaHalaman";
import { SaringUrl } from "@/components/ui/Saring";
import { Tabel } from "@/components/ui/Tabel";
import { Tautan } from "@/components/ui/Tautan";
import { wajibPeran } from "@/lib/akses";
import { db } from "@/lib/db";
import { tglDariDb, tglPendek } from "@/lib/format";
import { STATUS_PROSES } from "@/lib/konstanta";

export const metadata: Metadata = { title: "Riwayat mutasi" };

export default async function RiwayatMutasi({ searchParams }: PageProps<"/mutasi/riwayat">) {
  await wajibPeran(["Sekretaris RT"]);
  const { status: diminta } = await searchParams;
  const status = STATUS_PROSES.find((s) => s === diminta);
  const semua = await db.mutasi.findMany({ orderBy: { id_mutasi: "desc" }, include: { warga: true } });
  // Mutasi terbaru tiap warga; mutasi Ditolak yang bukan terbaru berarti sudah diajukan ulang.
  const terbaru = new Map(semua.toReversed().map((m) => [m.id_warga, m.id_mutasi]));

  return (
    <>
      <KepalaHalaman judul="Mutasi" sub="Riwayat mutasi tidak dapat dihapus">
        <TabMutasi aktif="riwayat" />
      </KepalaHalaman>
      <div className="self-start">
        <SaringUrl id="f-stm" nama="status" label="Filter status" nilai={status ?? ""} opsi={[["", "Status: Semua"], ...STATUS_PROSES]} />
      </div>
      <Tabel
        id="tabel-mutasi"
        baris={semua.filter((m) => !status || m.status_verifikasi === status)}
        kunci={(m) => m.id_mutasi}
        kosong="Tidak ada mutasi."
        kolom={[
          { judul: "Tanggal", isi: (m) => tglPendek(tglDariDb(m.tanggal_peristiwa)) },
          { judul: "Jenis", isi: (m) => m.jenis_mutasi },
          { judul: "Warga", isi: (m) => m.warga.nama_lengkap, gaya: "font-semibold" },
          { judul: "Status", isi: (m) => <CapStatus status={m.status_verifikasi as StatusCap} /> },
          { judul: "Catatan Ketua RT", isi: (m) => m.catatan_verifikasi ?? "-", gaya: "text-teks-2 break-words" },
          {
            judul: "Aksi",
            gaya: "teks-tebal text-hijau-buku",
            isi: (m) =>
              m.status_verifikasi === "Ditolak" && terbaru.get(m.id_warga) === m.id_mutasi ? (
                <Tautan href={`/mutasi/${m.id_mutasi}/ulang`} className="hover:underline">
                  Ajukan ulang
                </Tautan>
              ) : (
                "–"
              ),
          },
        ]}
      />
    </>
  );
}
