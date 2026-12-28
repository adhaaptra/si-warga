import type { Metadata } from "next";
import { Calendar, Check } from "lucide-react";
import { UnduhPDF } from "./UnduhPDF";
import { KepalaHalaman } from "@/components/ui/KepalaHalaman";
import { Lembar } from "@/components/ui/Lembar";
import { Tautan } from "@/components/ui/Tautan";
import { wajibPeran } from "@/lib/akses";
import { dataRekap } from "@/lib/data";
import { namaBulan, periode, tglWib } from "@/lib/format";
import { akhirBulan, daftarBulan, rekap } from "@/lib/rekap";
import { sekarang } from "@/lib/waktu";

export const metadata: Metadata = { title: "Laporan" };

const tanda = (n: number, t: string) => (n ? `${t}${n}` : "0");

export default async function LaporanBulanan({ searchParams }: PageProps<"/laporan">) {
  await wajibPeran(["Ketua RT", "Sekretaris RT"]);
  const { bulan: diminta } = await searchParams;
  const hariIni = tglWib(await sekarang());
  const pilihan = daftarBulan(hariIni);
  const { y, m } = pilihan.find((b) => periode(b.y, b.m) === diminta) ?? pilihan[pilihan.length - 1];
  const r = rekap(await dataRekap(), y, m, hariIni);
  const bersih = r.akhir - r.awal;

  return (
    <>
      <KepalaHalaman judul="Laporan bulanan" sub="RT 07/RW 04 Desa Mekar Harmoni (fiktif)">
        <UnduhPDF periode={periode(y, m)} />
      </KepalaHalaman>
      <nav aria-label="Bulan" className="flex flex-wrap items-center gap-[8px]">
        <span className="teks-label text-teks-2" aria-hidden>Bulan</span>
        {pilihan.map((b) => {
          const aktif = b.y === y && b.m === m;
          return (
            <Tautan
              key={periode(b.y, b.m)}
              href={`/laporan?bulan=${periode(b.y, b.m)}`}
              aria-current={aktif ? "page" : undefined}
              className="flex items-center gap-[8px] rounded-full border border-garis-kuat bg-permukaan px-[14px] py-[9px] hover:border-hijau-buku aria-[current=page]:border-hijau-buku aria-[current=page]:bg-hijau-buku aria-[current=page]:font-semibold aria-[current=page]:text-teks-terang"
            >
              {aktif && <Calendar size={16} aria-hidden />}
              {namaBulan(b.y, b.m)}
            </Tautan>
          );
        })}
      </nav>
      <div className="grid items-start gap-[24px] @min-[900px]/isi:grid-cols-[minmax(0,1fr)_320px]">
        <Lembar
          className="tabel:px-[44px] tabel:py-[40px]"
          kop="Laporan kependudukan bulanan"
          judul={namaBulan(y, m)}
          sub={`RT 07/RW 04 Desa Mekar Harmoni (fiktif) · periode 1–${Number(akhirBulan(y, m).slice(8))} ${namaBulan(y, m)}`}
        >
          <div className="mt-[24px] grid gap-[24px] @min-[560px]/isi:grid-cols-2 @min-[560px]/isi:gap-[40px]">
            <TabelRekap
              id="t-mutasi"
              judul="Mutasi penduduk"
              baris={[
                ["Warga awal bulan", r.awal],
                ["Lahir", tanda(r.lahir, "+")],
                ["Datang", tanda(r.datang, "+")],
                ["Meninggal", tanda(r.meninggal, "−")],
                ["Pindah", tanda(r.pindah, "−")],
                ["Warga akhir bulan", r.akhir],
              ]}
            />
            <TabelRekap
              id="t-komposisi"
              judul="Komposisi akhir bulan"
              baris={[
                ["Laki-laki", r.l],
                ["Perempuan", r.p],
                ["Usia 0–17 tahun", r.u0],
                ["Usia 18–59 tahun", r.u18],
                ["Usia 60 tahun ke atas", r.u60],
                ["Jumlah KK", r.kk],
              ]}
            />
          </div>
          <p className="teks-kecil mt-[24px] text-teks-2">
            Hanya mutasi berstatus Disetujui yang dihitung, menurut tanggal peristiwa. Laporan hanya memuat angka agregat
            tanpa NIK dan nomor KK.
          </p>
        </Lembar>
        <div className="flex flex-col gap-[16px]">
          <section className="kartu">
            <h2 className="teks-label text-teks-2">Perubahan bersih</h2>
            <p className="teks-angka-besar mt-[6px]">
              {bersih < 0 ? "−" : bersih > 0 ? "+" : ""}
              {Math.abs(bersih)} warga
            </p>
            <p className="teks-kecil mt-[6px] text-teks-2">
              {r.awal} warga aktif di awal bulan menjadi {r.akhir} di akhir bulan.
            </p>
          </section>
          <section className="kartu">
            <h2 className="teks-h3">Isi berkas PDF</h2>
            <ul className="teks-kecil mt-[10px] flex flex-col gap-[10px]">
              {["Dua tabel yang sama dengan tampilan ini", "Kop RT 07/RW 04 dan periode laporan", "Tanpa NIK dan nomor KK"].map((t) => (
                <li key={t} className="flex gap-[8px]">
                  <Check size={16} className="mt-px shrink-0 text-setuju" aria-hidden />
                  {t}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}

interface TabelRekapProps {
  id: string;
  judul: string;
  baris: readonly (readonly [string, string | number])[];
}

function TabelRekap({ id, judul, baris }: TabelRekapProps) {
  return (
    <section>
      <h3 className="teks-h3">{judul}</h3>
      <table id={id} className="mt-[8px] w-full">
        <thead>
          <tr className="teks-label border-b border-garis-kuat text-teks-3">
            <th scope="col" className="py-[7px] text-left">Uraian</th>
            <th scope="col" className="py-[7px] text-right">Jumlah</th>
          </tr>
        </thead>
        <tbody>
          {baris.map(([uraian, jumlah]) => (
            <tr key={uraian} className="border-b border-garis last:border-garis-kuat last:font-semibold">
              <td className="py-[11px]">{uraian}</td>
              <td className="teks-mono py-[11px] text-right">{jumlah}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
