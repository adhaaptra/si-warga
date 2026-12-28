import type { Metadata } from "next";
import type { ReactNode } from "react";
import { BulatanIkon } from "../mutasi/TabMutasi";
import { putuskanMutasi } from "./aksi";
import { CapStatus, type StatusCap } from "@/components/ui/CapStatus";
import { FormKeputusan } from "@/components/ui/FormKeputusan";
import { KepalaHalaman } from "@/components/ui/KepalaHalaman";
import { Lembar, Rincian } from "@/components/ui/Lembar";
import { Kosong } from "@/components/ui/Tabel";
import { Tautan } from "@/components/ui/Tautan";
import { kelasTombol } from "@/components/ui/Tombol";
import { wajibPeran } from "@/lib/akses";
import { rumah } from "@/lib/data";
import { db } from "@/lib/db";
import { dariWib, tglDariDb, tglPanjang, tglPendek, tglWib, waktuPanjang } from "@/lib/format";
import type { JenisMutasi } from "@/lib/konstanta";
import type { Prisma } from "@/lib/prisma/client";
import { samar } from "@/lib/samar";
import { idDari } from "@/lib/validasi/umum";
import { sekarang } from "@/lib/waktu";

export const metadata: Metadata = { title: "Verifikasi Mutasi" };

const LENGKAP = {
  warga: { include: { kartu_keluarga: true } },
  pencatat: { include: { warga: true } },
  verifikator: { include: { warga: true } },
} satisfies Prisma.mutasiInclude;
type MutasiLengkap = Prisma.mutasiGetPayload<{ include: typeof LENGKAP }>;

const judulMutasi = (m: MutasiLengkap) => `${m.jenis_mutasi} · ${m.warga.nama_lengkap}`;

export default async function VerifikasiMutasi({ searchParams }: PageProps<"/verifikasi">) {
  const { nama } = await wajibPeran(["Ketua RT"]);
  const id = idDari((await searchParams).id);
  const awalHari = dariWib(`${tglWib(await sekarang())}T00:00`);
  const [antrean, selesai, diminta] = await Promise.all([
    db.mutasi.findMany({ where: { status_verifikasi: "Diajukan" }, orderBy: { id_mutasi: "asc" }, include: LENGKAP }),
    db.mutasi.findMany({
      where: { diverifikasi_pada: { gte: awalHari } },
      orderBy: { diverifikasi_pada: "desc" },
      include: LENGKAP,
    }),
    id ? db.mutasi.findUnique({ where: { id_mutasi: id }, include: LENGKAP }) : null,
  ]);
  const dipilih = diminta ?? antrean.at(0);

  return (
    <>
      <KepalaHalaman judul="Verifikasi mutasi" sub="Ketua RT menyetujui atau menolak mutasi tanpa mengubah isinya.">
        <span className="rounded-full border border-garis-kuat bg-permukaan px-[14px] py-[9px]">
          Antrean {antrean.length}
        </span>
      </KepalaHalaman>
      <div className="grid items-start gap-[24px] @min-[860px]/isi:grid-cols-[340px_minmax(0,1fr)]">
        <section className="kartu flex flex-col gap-[12px] p-[20px]" aria-label="Antrean verifikasi">
          <h2 className="teks-h3">Antrean verifikasi</h2>
          {antrean.length ? (
            <>
              <p className="teks-kecil text-teks-2">Urut dari pengajuan paling awal.</p>
              {antrean.map((m) => (
                <Tautan
                  key={m.id_mutasi}
                  href={`/verifikasi?id=${m.id_mutasi}`}
                  data-act="pilih-verif"
                  aria-current={m.id_mutasi === dipilih?.id_mutasi ? "page" : undefined}
                  className="group flex items-center gap-[12px] rounded-[10px] border border-garis p-[14px] hover:border-hijau-buku aria-[current=page]:border-hijau-buku aria-[current=page]:bg-hijau-muda aria-[current=page]:shadow-[inset_0_0_0_1px_var(--color-hijau-buku)]"
                >
                  <BulatanIkon jenis={m.jenis_mutasi as JenisMutasi} kecil />
                  <span className="min-w-0">
                    <span className="teks-tebal block">{judulMutasi(m)}</span>
                    <span className="teks-kecil text-teks-2">
                      {rumah(m.warga.kartu_keluarga)} · {tglPendek(tglDariDb(m.tanggal_peristiwa))}
                    </span>
                  </span>
                </Tautan>
              ))}
            </>
          ) : (
            <p className="text-teks-2">Antrean kosong.</p>
          )}
          {selesai.length > 0 && (
            <>
              <h3 className="teks-cap mt-[8px] text-teks-3">Selesai hari ini</h3>
              {selesai.map((m) => (
                <Tautan
                  key={m.id_mutasi}
                  href={`/verifikasi?id=${m.id_mutasi}`}
                  className="flex items-center justify-between gap-[10px] text-teks-2 hover:text-hijau-buku"
                >
                  {judulMutasi(m)}
                  <CapStatus status={m.status_verifikasi as StatusCap} />
                </Tautan>
              ))}
            </>
          )}
        </section>
        {dipilih ? (
          <div className="flex min-w-0 flex-col gap-[20px]">
            <LembarMutasi m={dipilih} ketua={nama} />
            {dipilih.status_verifikasi === "Diajukan" ? (
              <FormKeputusan
                key={dipilih.id_mutasi}
                aksi={putuskanMutasi.bind(null, dipilih.id_mutasi)}
                idCatatan="f-catatan"
                placeholder="Tulis alasan bila mutasi ditolak"
                bantuan="Catatan tampil di riwayat mutasi Sekretaris RT."
                labelSetuju="Setujui"
              />
            ) : (
              <Berikutnya antrean={antrean} />
            )}
          </div>
        ) : (
          <Kosong>Tidak ada mutasi yang menunggu verifikasi.</Kosong>
        )}
      </div>
    </>
  );
}

function LembarMutasi({ m, ketua }: { m: MutasiLengkap; ketua: string }) {
  const { warga: w } = m;
  const diajukan = m.status_verifikasi === "Diajukan";
  const masuk = m.jenis_mutasi === "Lahir" || m.jenis_mutasi === "Datang";
  const baris: [string, ReactNode][] = [
    ["Jenis mutasi", m.jenis_mutasi],
    ["NIK", <span key="nik" className="teks-mono font-normal">{samar(w.nik)}</span>],
    ["Nomor KK", `${samar(w.kartu_keluarga.no_kk)} · ${rumah(w.kartu_keluarga)}`],
    ["Tanggal peristiwa", tglPanjang(tglDariDb(m.tanggal_peristiwa))],
  ];
  if (masuk) {
    baris.push(
      ["Jenis kelamin", w.jenis_kelamin === "L" ? "Laki-laki" : "Perempuan"],
      ["Tempat, tanggal lahir", `${w.tempat_lahir}, ${tglPanjang(tglDariDb(w.tanggal_lahir))}`],
      ["Hubungan keluarga", w.hubungan_keluarga],
    );
  }
  baris.push(["Keterangan", m.keterangan || "-"]);
  if (m.catatan_verifikasi) baris.push(["Catatan Ketua RT", m.catatan_verifikasi]);
  const status = (diajukan ? "Menunggu" : m.status_verifikasi) as StatusCap;

  return (
    <Lembar
      kop={`Lembar mutasi · ${m.jenis_mutasi}`}
      judul={w.nama_lengkap}
      sub={`Dicatat ${waktuPanjang(m.dibuat_pada)} oleh ${m.pencatat.warga.nama_lengkap} (Sekretaris RT)`}
      cap={<CapStatus status={status} />}
    >
      <Rincian baris={baris} />
      <div className="mt-[24px] flex flex-wrap items-end justify-between gap-[24px]">
        <div>
          <p className="teks-kecil text-teks-3">Diverifikasi oleh</p>
          <p className="teks-tebal mt-[4px]">{m.verifikator?.warga.nama_lengkap ?? ketua}, Ketua RT 07</p>
          <p className="teks-kecil mt-[4px] text-teks-2">
            {m.diverifikasi_pada ? waktuPanjang(m.diverifikasi_pada) : "Menunggu keputusan"}
          </p>
        </div>
        {m.diverifikasi_pada ? (
          <div id="cap-verifikasi" className="flex h-[104px] w-[240px] items-center justify-center">
            <CapStatus
              status={status}
              keterangan={`RT 07 · ${tglWib(m.diverifikasi_pada).split("-").toReversed().join(".")}`}
              className="rotate-7"
            />
          </div>
        ) : (
          <p className="teks-kecil flex h-[104px] w-[240px] items-center justify-center rounded-[3px] border border-dashed border-garis-kuat text-teks-3">
            Tempat cap verifikasi
          </p>
        )}
      </div>
    </Lembar>
  );
}

function Berikutnya({ antrean }: { antrean: readonly MutasiLengkap[] }) {
  const lanjut = antrean.at(0);
  if (!lanjut) return <Kosong>Tidak ada mutasi yang menunggu verifikasi.</Kosong>;
  return (
    <section className="kartu flex flex-wrap items-center justify-between gap-[16px]">
      <div>
        <p className="teks-tebal">Masih ada {antrean.length} mutasi di antrean</p>
        <p className="teks-kecil mt-[2px] text-teks-2">
          {judulMutasi(lanjut)}, {rumah(lanjut.warga.kartu_keluarga)}
        </p>
      </div>
      <Tautan href={`/verifikasi?id=${lanjut.id_mutasi}`} className={kelasTombol()}>
        Tinjau berikutnya
      </Tautan>
    </section>
  );
}
