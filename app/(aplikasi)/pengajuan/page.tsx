import type { Metadata } from "next";
import { ArrowRight, Clock } from "lucide-react";
import { putuskanPengajuan } from "./aksi";
import { CapStatus, type StatusCap } from "@/components/ui/CapStatus";
import { FormKeputusan } from "@/components/ui/FormKeputusan";
import { KepalaHalaman } from "@/components/ui/KepalaHalaman";
import { Lembar, Rincian } from "@/components/ui/Lembar";
import { Kosong, Tabel } from "@/components/ui/Tabel";
import { Tautan } from "@/components/ui/Tautan";
import { wajibPeran } from "@/lib/akses";
import { rumah } from "@/lib/data";
import { db } from "@/lib/db";
import { nilaiTampil, sisaWaktu, waktuPanjang, waktuPendek } from "@/lib/format";
import { KOLOM_PERBAIKAN, type KolomPerbaikan } from "@/lib/konstanta";
import type { Prisma } from "@/lib/prisma/client";
import { samar } from "@/lib/samar";
import { idDari } from "@/lib/validasi/umum";
import { sekarang } from "@/lib/waktu";

export const metadata: Metadata = { title: "Pengajuan Perbaikan" };

const LENGKAP = {
  warga: { include: { kartu_keluarga: true } },
  pengaju: { include: { warga: true } },
} satisfies Prisma.pengajuan_perbaikanInclude;
type PengajuanLengkap = Prisma.pengajuan_perbaikanGetPayload<{ include: typeof LENGKAP }>;

const namaKolom = (p: { kolom_data: string }) => KOLOM_PERBAIKAN[p.kolom_data as KolomPerbaikan];

export default async function PengajuanPerbaikan({ searchParams }: PageProps<"/pengajuan">) {
  await wajibPeran(["Sekretaris RT"]);
  const id = idDari((await searchParams).id);
  const waktu = await sekarang();
  const semua = await db.pengajuan_perbaikan.findMany({ orderBy: { tenggat_pada: "asc" }, include: LENGKAP });
  const antrean = semua.filter((p) => p.status_pengajuan === "Diajukan");
  const riwayat = semua
    .filter((p) => p.status_pengajuan !== "Diajukan")
    .toSorted((a, b) => b.id_pengajuan - a.id_pengajuan);
  const dipilih = antrean.find((p) => p.id_pengajuan === id) ?? antrean.at(0);

  return (
    <>
      <KepalaHalaman judul="Pengajuan perbaikan" sub="Pengajuan diproses paling lama 3 x 24 jam sejak diterima." />
      <div className="grid items-start gap-[24px] @min-[860px]/isi:grid-cols-[340px_minmax(0,1fr)]">
        <section className="kartu flex flex-col gap-[12px] p-[20px]" aria-label="Antrean pengajuan">
          <h2 className="teks-h3">Antrean ({antrean.length})</h2>
          {antrean.length ? (
            <>
              <p className="teks-kecil text-teks-2">Urut dari tenggat paling dekat.</p>
              {antrean.map((p) => (
                <Tautan
                  key={p.id_pengajuan}
                  href={`/pengajuan?id=${p.id_pengajuan}`}
                  data-act="pilih-peng"
                  aria-current={p.id_pengajuan === dipilih?.id_pengajuan ? "page" : undefined}
                  className="flex flex-col gap-[4px] rounded-[10px] border border-garis p-[14px] hover:border-hijau-buku aria-[current=page]:border-hijau-buku aria-[current=page]:bg-hijau-muda aria-[current=page]:shadow-[inset_0_0_0_1px_var(--color-hijau-buku)]"
                >
                  <span className="flex items-center justify-between gap-[10px]">
                    <span className="teks-tebal">{p.warga.nama_lengkap}</span>
                    <CapStatus status="Diajukan" />
                  </span>
                  <span className="teks-kecil text-teks-2">
                    {namaKolom(p)} · diajukan {p.pengaju.warga.nama_lengkap}
                  </span>
                  <span
                    className={`teks-kecil flex items-center gap-[6px] font-semibold ${p.tenggat_pada < waktu ? "text-tolak" : "text-tunggu"}`}
                  >
                    <Clock size={14} aria-hidden />
                    {sisaWaktu(p.tenggat_pada, waktu)}
                  </span>
                </Tautan>
              ))}
            </>
          ) : (
            <p className="text-teks-2">Antrean kosong.</p>
          )}
        </section>
        {dipilih ? (
          <div className="flex min-w-0 flex-col gap-[20px]">
            <LembarPengajuan p={dipilih} />
            <FormKeputusan
              key={dipilih.id_pengajuan}
              aksi={putuskanPengajuan.bind(null, dipilih.id_pengajuan)}
              idCatatan="f-catatan-p"
              placeholder="Tulis alasan bila pengajuan ditolak"
              bantuan="Warga melihat catatan ini di halaman Status pengajuan."
              labelSetuju="Setujui dan terapkan"
              penjelasan={`Bila disetujui, ${namaKolom(dipilih).toLowerCase().replace(" hp", " HP")} ${dipilih.warga.nama_lengkap} di Data Warga langsung berubah menjadi ${nilaiTampil(dipilih.kolom_data, dipilih.nilai_usulan)}.`}
            />
          </div>
        ) : (
          <Kosong>Tidak ada pengajuan yang perlu diproses.</Kosong>
        )}
      </div>
      {riwayat.length > 0 && (
        <>
          <h2 className="teks-h2">Riwayat</h2>
          <Tabel
            id="tabel-pengajuan"
            baris={riwayat}
            kunci={(p) => p.id_pengajuan}
            kosong=""
            kolom={[
              { judul: "Anggota", isi: (p) => p.warga.nama_lengkap, gaya: "font-semibold" },
              { judul: "Kolom", isi: namaKolom },
              { judul: "Status", isi: (p) => <CapStatus status={p.status_pengajuan as StatusCap} /> },
              { judul: "Catatan", isi: (p) => p.catatan_proses ?? "-", gaya: "text-teks-2 break-words" },
              { judul: "Diproses", isi: (p) => (p.diproses_pada ? waktuPendek(p.diproses_pada) : "-") },
            ]}
          />
        </>
      )}
    </>
  );
}

function LembarPengajuan({ p }: { p: PengajuanLengkap }) {
  const { warga: w } = p;
  return (
    <Lembar
      kop="Lembar pengajuan perbaikan"
      judul={`${w.nama_lengkap} · ${namaKolom(p)}`}
      sub={`Diajukan ${waktuPanjang(p.diajukan_pada)} oleh ${p.pengaju.warga.nama_lengkap} (Warga)`}
      cap={<CapStatus status="Diajukan" />}
      tanpaGaris
    >
      <div className="mt-[18px] mb-[8px] flex flex-wrap items-center gap-x-[16px] gap-y-[8px] rounded-[8px] border border-garis bg-permukaan-2 px-[18px] py-[14px]">
        <div className="min-w-0">
          <p className="teks-kecil text-teks-3">Nilai saat ini</p>
          <p className="break-words text-teks-2">{nilaiTampil(p.kolom_data, p.nilai_lama) || "(kosong)"}</p>
        </div>
        <ArrowRight size={16} aria-hidden className="shrink-0 text-teks-2" />
        <div className="min-w-0">
          <p className="teks-kecil text-teks-3">Nilai usulan</p>
          <p className="font-semibold break-words">{nilaiTampil(p.kolom_data, p.nilai_usulan)}</p>
        </div>
      </div>
      <Rincian
        baris={[
          ["Pengaju", `${p.pengaju.warga.nama_lengkap} (Warga)`],
          ["Anggota", `${w.nama_lengkap}, ${w.hubungan_keluarga}`],
          ["Kartu keluarga", `${samar(w.kartu_keluarga.no_kk)} · ${rumah(w.kartu_keluarga)}`],
          ["Kolom", namaKolom(p)],
          ["Alasan", p.alasan],
          ["Tenggat", waktuPanjang(p.tenggat_pada)],
        ]}
      />
    </Lembar>
  );
}
