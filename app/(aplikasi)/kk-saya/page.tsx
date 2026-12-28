import type { Metadata } from "next";
import type { ReactNode } from "react";
import { House } from "lucide-react";
import { KepalaHalaman } from "@/components/ui/KepalaHalaman";
import { Tautan } from "@/components/ui/Tautan";
import { kelasTombol } from "@/components/ui/Tombol";
import { wajibPeran } from "@/lib/akses";
import { rumah } from "@/lib/data";
import { db } from "@/lib/db";
import { tglDariDb, tglPanjang } from "@/lib/format";
import { samar } from "@/lib/samar";

export const metadata: Metadata = { title: "Data KK Saya" };

export default async function KKSaya() {
  const { id_warga } = await wajibPeran(["Warga"]);
  const { kartu_keluarga: kk } = await db.warga.findUniqueOrThrow({
    where: { id_warga },
    select: {
      kartu_keluarga: {
        include: { warga: { where: { status_warga: { in: ["Aktif", "Menunggu"] } }, orderBy: { id_warga: "asc" } } },
      },
    },
  });

  return (
    <>
      <KepalaHalaman judul="Data KK Saya" sub="Hanya kartu keluarga Anda yang ditampilkan." />
      <section className="kartu max-w-[720px]">
        <div className="flex items-center gap-[12px] border-b border-garis pb-[12px]">
          <span className="flex size-[36px] shrink-0 items-center justify-center rounded-full bg-hijau-muda text-hijau-buku">
            <House size={18} aria-hidden />
          </span>
          <div>
            <p className="teks-cap text-hijau-buku">Kartu keluarga</p>
            <h2 className="teks-h2">{rumah(kk)}</h2>
          </div>
        </div>
        <dl className="[&>div]:mt-[20px]">
          <Baris label="Nomor KK"><span className="teks-mono font-normal">{samar(kk.no_kk)}</span></Baris>
          <Baris label="Alamat">{rumah(kk)}</Baris>
          <Baris label="Jumlah anggota">{kk.warga.length} orang</Baris>
        </dl>
      </section>
      <h2 className="teks-h3">Anggota keluarga</h2>
      <ul id="anggota-kk" className="grid lebar:-mt-[8px] gap-[16px] @min-[760px]/isi:grid-cols-2">
        {kk.warga.map((w) => {
          const sendiri = w.id_warga === id_warga;
          return (
            <li key={w.id_warga} className="kartu">
              <div className="flex items-center gap-[10px]">
                <h3 className="teks-tebal min-w-0 break-words">{w.nama_lengkap}</h3>
                {sendiri && (
                  <span className="teks-kecil rounded-full bg-hijau-muda px-[8px] font-semibold text-hijau-buku">Anda</span>
                )}
                <span className="teks-kecil ml-auto text-right text-teks-2">{w.hubungan_keluarga}</span>
              </div>
              <dl>
                <Baris label="NIK">
                  <span className="teks-mono font-normal">{sendiri ? (w.nik ?? "(belum terbit)") : samar(w.nik)}</span>
                </Baris>
                <Baris label="Tanggal lahir">{tglPanjang(tglDariDb(w.tanggal_lahir))}</Baris>
                <Baris label="Pekerjaan">{w.pekerjaan ?? "-"}</Baris>
              </dl>
            </li>
          );
        })}
      </ul>
      <div className="flex flex-col gap-[10px] lebar:flex-row">
        <Tautan href="/ajukan" className={kelasTombol()}>Ajukan perbaikan data</Tautan>
        <Tautan href="/status-pengajuan" className={kelasTombol("sekunder")}>Status pengajuan</Tautan>
      </div>
      <p className="teks-kecil text-teks-2 lebar:-mt-[8px]">
        NIK anggota lain disamarkan. Data yang keliru dapat diajukan perbaikannya dan diproses Sekretaris RT paling lama
        3 x 24 jam.
      </p>
    </>
  );
}

function Baris({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="mt-[14px] grid grid-cols-[130px_minmax(0,1fr)] items-baseline">
      <dt className="teks-kecil text-teks-2">{label}</dt>
      <dd className="font-semibold break-words">{children}</dd>
    </div>
  );
}
