import type { Metadata } from "next";
import { FormAjukan } from "./FormAjukan";
import { CapStatus, type StatusCap } from "@/components/ui/CapStatus";
import { KepalaHalaman } from "@/components/ui/KepalaHalaman";
import { Rincian } from "@/components/ui/Lembar";
import { Tautan } from "@/components/ui/Tautan";
import { kelasTombol } from "@/components/ui/Tombol";
import { wajibPeran } from "@/lib/akses";
import { db } from "@/lib/db";
import { nilaiTampil, tglWib, waktuPanjang } from "@/lib/format";
import { KOLOM_PERBAIKAN, type KolomPerbaikan } from "@/lib/konstanta";
import { nilaiPerbaikan } from "@/lib/validasi/pengajuan";
import { idDari } from "@/lib/validasi/umum";
import { sekarang } from "@/lib/waktu";

export const metadata: Metadata = { title: "Ajukan Perbaikan" };

export default async function AjukanPerbaikan({ searchParams }: PageProps<"/ajukan">) {
  const { id_pengguna, id_warga } = await wajibPeran(["Warga"]);
  const terkirim = idDari((await searchParams).terkirim);
  // Disaring menurut pengaju, supaya pengajuan orang lain tidak terbuka dengan mengubah URL.
  const pengajuan =
    terkirim &&
    (await db.pengajuan_perbaikan.findFirst({
      where: { id_pengajuan: terkirim, id_pengaju: id_pengguna },
      include: { warga: true },
    }));

  if (pengajuan) {
    return (
      <>
        <KepalaHalaman judul="Pengajuan terkirim" />
        <section className="kartu max-w-[720px]">
          <CapStatus status={pengajuan.status_pengajuan as StatusCap} />
          <Rincian
            baris={[
              ["Anggota", pengajuan.warga.nama_lengkap],
              ["Kolom", KOLOM_PERBAIKAN[pengajuan.kolom_data as KolomPerbaikan]],
              ["Nilai usulan", nilaiTampil(pengajuan.kolom_data, pengajuan.nilai_usulan)],
              ["Tenggat proses", `${waktuPanjang(pengajuan.tenggat_pada)} (3 x 24 jam)`],
            ]}
          />
        </section>
        <div className="flex flex-col gap-[10px] lebar:flex-row">
          <Tautan href="/status-pengajuan" className={kelasTombol()}>Lihat status pengajuan</Tautan>
          <Tautan href="/ajukan" className={kelasTombol("sekunder")}>Ajukan perbaikan lain</Tautan>
        </div>
      </>
    );
  }

  const { id_kk } = await db.warga.findUniqueOrThrow({ where: { id_warga }, select: { id_kk: true } });
  const anggota = await db.warga.findMany({ where: { id_kk, status_warga: "Aktif" }, orderBy: { id_warga: "asc" } });
  return (
    <>
      <KepalaHalaman
        judul="Ajukan perbaikan data"
        sub="Data asli belum berubah sampai Sekretaris RT menyetujui pengajuan."
      />
      <FormAjukan
        anggota={anggota.map((w) => ({ id: String(w.id_warga), nama: w.nama_lengkap, nilai: nilaiPerbaikan(w) }))}
        hariIni={tglWib(await sekarang())}
      />
      <p className="teks-kecil text-teks-2 lebar:-mt-[8px]">
        Kolom yang dapat diajukan: nama lengkap, tempat lahir, tanggal lahir, status perkawinan, pekerjaan, dan nomor HP.
      </p>
    </>
  );
}
