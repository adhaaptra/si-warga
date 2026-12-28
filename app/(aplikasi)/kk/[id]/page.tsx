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
import { samar } from "@/lib/samar";
import { idDari } from "@/lib/validasi/umum";

export const metadata: Metadata = { title: "Rincian KK" };

/** Ketua RT membuka halaman ini dari peta blok, dalam mode baca. */
export default async function RincianKK({ params }: PageProps<"/kk/[id]">) {
  const { peran } = await wajibPeran(["Sekretaris RT", "Ketua RT"]);
  const id_kk = idDari((await params).id);
  const kk =
    id_kk &&
    (await db.kartu_keluarga.findUnique({ where: { id_kk }, include: { warga: { orderBy: { id_warga: "asc" } } } }));
  if (!kk) notFound();
  const sekretaris = peran === "Sekretaris RT";

  return (
    <>
      <KepalaHalaman judul="Rincian kartu keluarga" sub={sekretaris ? undefined : "Mode baca"}>
        <div className="flex gap-[12px]">
          {sekretaris && (
            <Tautan href={`/kk/${kk.id_kk}/ubah`} className={kelasTombol()}>
              Ubah
            </Tautan>
          )}
          <Tautan href={sekretaris ? await jalurDaftar("kk") : "/dasbor"} className={kelasTombol("sekunder")}>
            Kembali
          </Tautan>
        </div>
      </KepalaHalaman>
      <Lembar kop="Lembar kartu keluarga" judul={rumah(kk)} cap={<CapStatus status={kk.status_kk as StatusCap} />}>
        <Rincian
          baris={[
            ["Nomor KK", <span key="no" className="teks-mono font-medium">{kk.no_kk}</span>],
            ["Alamat", kk.alamat],
            ["Nomor rumah", kk.nomor_rumah],
            ["Status KK", kk.status_kk],
          ]}
        />
      </Lembar>
      <h2 className="teks-h2">Anggota keluarga</h2>
      <Tabel
        id="tabel-anggota"
        baris={kk.warga}
        kunci={(w) => w.id_warga}
        kosong="Belum ada anggota. Tambahkan melalui Data Warga atau Mutasi."
        kolom={[
          { judul: "Nama", isi: (w) => w.nama_lengkap, gaya: "font-semibold" },
          { judul: "NIK", isi: (w) => samar(w.nik), gaya: "teks-mono" },
          { judul: "Hubungan", isi: (w) => w.hubungan_keluarga },
          { judul: "Status", isi: (w) => <CapStatus status={w.status_warga as StatusCap} /> },
        ]}
      />
    </>
  );
}
