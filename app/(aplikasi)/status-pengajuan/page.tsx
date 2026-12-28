import type { Metadata } from "next";
import { ArrowRight, Check, X } from "lucide-react";
import { CapStatus, type StatusCap } from "@/components/ui/CapStatus";
import { KepalaHalaman } from "@/components/ui/KepalaHalaman";
import { Kosong } from "@/components/ui/Tabel";
import { Tautan } from "@/components/ui/Tautan";
import { kelasTombol } from "@/components/ui/Tombol";
import { wajibPeran } from "@/lib/akses";
import { db } from "@/lib/db";
import { nilaiTampil, waktuPanjang } from "@/lib/format";
import { KOLOM_PERBAIKAN, type KolomPerbaikan } from "@/lib/konstanta";

export const metadata: Metadata = { title: "Status Pengajuan" };

export default async function StatusPengajuan() {
  const { id_pengguna } = await wajibPeran(["Warga"]);
  const daftar = await db.pengajuan_perbaikan.findMany({
    where: { id_pengaju: id_pengguna },
    orderBy: { id_pengajuan: "desc" },
    include: { warga: true },
  });

  return (
    <>
      <KepalaHalaman judul="Status pengajuan" sub="Pengajuan perbaikan yang Anda kirim." />
      {daftar.length ? (
        <ul id="daftar-pengajuan" className="grid gap-[16px] @min-[760px]/isi:grid-cols-2">
          {daftar.map((p) => (
            <li key={p.id_pengajuan} className="kartu flex flex-col gap-[14px]">
              <div className="flex items-start justify-between gap-[12px]">
                <div className="min-w-0">
                  <h2 className="teks-h3">{KOLOM_PERBAIKAN[p.kolom_data as KolomPerbaikan]}</h2>
                  <p className="teks-kecil mt-[2px] text-teks-2">{p.warga.nama_lengkap}</p>
                </div>
                <CapStatus status={p.status_pengajuan as StatusCap} />
              </div>
              <p className="flex flex-wrap items-center gap-[10px] rounded-[8px] border border-garis bg-permukaan-2 px-[12px] py-[10px]">
                <span className="min-w-0 break-words text-teks-3">
                  {nilaiTampil(p.kolom_data, p.nilai_lama) || "(kosong)"}
                </span>
                <ArrowRight size={14} aria-label="menjadi" className="shrink-0 text-teks-3" />
                <span className="min-w-0 font-semibold break-words">{nilaiTampil(p.kolom_data, p.nilai_usulan)}</span>
              </p>
              <ol className="flex flex-col gap-[16px] pt-[10px] pb-[6px]">
                <Tahap keadaan="selesai" judul="Dikirim" ket={waktuPanjang(p.diajukan_pada)} />
                <Tahap
                  keadaan={p.diproses_pada ? (p.status_pengajuan === "Ditolak" ? "ditolak" : "selesai") : "menunggu"}
                  judul="Keputusan Sekretaris RT"
                  ket={p.diproses_pada ? waktuPanjang(p.diproses_pada) : `Paling lambat ${waktuPanjang(p.tenggat_pada)}`}
                />
              </ol>
              <p className="border-t border-garis pt-[18px]">
                <span className="teks-kecil mr-[12px] text-teks-2">Catatan Sekretaris RT</span>
                <span className="font-semibold break-words">{p.catatan_proses ?? "–"}</span>
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <Kosong>Belum ada pengajuan.</Kosong>
      )}
      <Tautan href="/ajukan" className={`${kelasTombol("sekunder")} lebar:self-start`}>
        {daftar.length ? "Ajukan perbaikan lain" : "Ajukan perbaikan"}
      </Tautan>
      <p className="teks-kecil text-teks-2 lebar:-mt-[8px]">Bila ditolak, catatan Sekretaris RT tampil di kartu ini.</p>
    </>
  );
}

const GAYA_TAHAP = {
  selesai: "bg-hijau-buku text-teks-terang",
  ditolak: "bg-tolak text-teks-terang",
  menunggu: "border border-dashed border-garis-kuat",
} as const;

interface TahapProps {
  keadaan: keyof typeof GAYA_TAHAP;
  judul: string;
  ket: string;
}

function Tahap({ keadaan, judul, ket }: TahapProps) {
  const Ikon = keadaan === "ditolak" ? X : Check;
  return (
    <li className="flex gap-[12px]">
      <span className={`flex size-[20px] shrink-0 items-center justify-center rounded-full ${GAYA_TAHAP[keadaan]}`}>
        {keadaan !== "menunggu" && <Ikon size={13} aria-hidden />}
      </span>
      <div>
        <p className={`teks-tebal ${keadaan === "menunggu" ? "text-teks-2" : ""}`}>{judul}</p>
        <p className="teks-kecil text-teks-2">{ket}</p>
      </div>
    </li>
  );
}
