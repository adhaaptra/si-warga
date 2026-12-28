import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CapStatus, type StatusCap } from "@/components/ui/CapStatus";
import { KepalaHalaman } from "@/components/ui/KepalaHalaman";
import { Lembar, Rincian } from "@/components/ui/Lembar";
import { Tabel } from "@/components/ui/Tabel";
import { Tautan } from "@/components/ui/Tautan";
import { kelasTombol } from "@/components/ui/Tombol";
import { wajibPeran } from "@/lib/akses";
import { jalurDaftar } from "@/lib/cari";
import { rumah } from "@/lib/data";
import { db } from "@/lib/db";
import { tglDariDb, tglPanjang, tglPendek, waktuPanjang } from "@/lib/format";
import { idDari } from "@/lib/validasi/umum";

export const metadata: Metadata = { title: "Rincian warga" };

export default async function RincianWarga({ params }: PageProps<"/warga/[id]">) {
  const { peran } = await wajibPeran(["Sekretaris RT", "Ketua RT"]);
  const id_warga = idDari((await params).id);
  const w =
    id_warga &&
    (await db.warga.findUnique({
      where: { id_warga },
      include: { kartu_keluarga: true, mutasi: { orderBy: { id_mutasi: "asc" } } },
    }));
  if (!w) notFound();
  const mono = (nomor: string) => <span className="teks-mono font-medium">{nomor}</span>;

  return (
    <>
      <KepalaHalaman judul="Rincian data warga">
        <div className="flex gap-[12px]">
          {peran === "Sekretaris RT" && (
            <Tautan href={`/warga/${w.id_warga}/ubah`} className={kelasTombol()}>
              Ubah
            </Tautan>
          )}
          <Tautan href={await jalurDaftar("warga")} className={kelasTombol("sekunder")}>
            Kembali
          </Tautan>
        </div>
      </KepalaHalaman>
      <Lembar
        kop="Lembar data warga"
        judul={w.nama_lengkap}
        sub={`Tercatat ${waktuPanjang(w.dibuat_pada)}`}
        cap={<CapStatus status={w.status_warga as StatusCap} />}
      >
        <Rincian
          baris={[
            ["NIK", mono(w.nik ?? "(belum terbit)")],
            ["Nomor KK", mono(w.kartu_keluarga.no_kk)],
            ["Alamat", rumah(w.kartu_keluarga)],
            ["Jenis kelamin", w.jenis_kelamin === "L" ? "Laki-laki" : "Perempuan"],
            ["Tempat, tanggal lahir", `${w.tempat_lahir}, ${tglPanjang(tglDariDb(w.tanggal_lahir))}`],
            ["Status perkawinan", w.status_perkawinan],
            ["Hubungan keluarga", w.hubungan_keluarga],
            ["Pekerjaan", w.pekerjaan ?? "-"],
            ["Nomor HP", w.no_hp ?? "-"],
            ["Status warga", w.status_warga],
          ]}
        />
      </Lembar>
      <h2 className="teks-h2">Riwayat mutasi</h2>
      <Tabel
        id="tabel-riwayat"
        baris={w.mutasi}
        kunci={(m) => m.id_mutasi}
        kosong="Belum ada mutasi. Data tercatat sebagai data awal."
        kolom={[
          { judul: "Tanggal", isi: (m) => tglPendek(tglDariDb(m.tanggal_peristiwa)) },
          { judul: "Jenis", isi: (m) => m.jenis_mutasi, gaya: "font-semibold" },
          { judul: "Status", isi: (m) => <CapStatus status={m.status_verifikasi as StatusCap} /> },
        ]}
      />
    </>
  );
}
