import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Calendar } from "lucide-react";
import { PetaBlok } from "./PetaBlok";
import { CapStatus, type StatusCap } from "@/components/ui/CapStatus";
import { KepalaHalaman } from "@/components/ui/KepalaHalaman";
import { Tautan } from "@/components/ui/Tautan";
import { kelasTombol } from "@/components/ui/Tombol";
import { wajibPeran } from "@/lib/akses";
import { dataRekap, kepala, rumah } from "@/lib/data";
import { db } from "@/lib/db";
import { angka, hariTanggal, namaBulan, periode, sisaWaktu, tglDariDb, tglPendek, tglWib } from "@/lib/format";
import { KOLOM_PERBAIKAN, type KolomPerbaikan } from "@/lib/konstanta";
import { kunciRumah, susunPeta } from "@/lib/peta";
import { daftarBulan, rekap, usia } from "@/lib/rekap";
import { samar } from "@/lib/samar";
import { sekarang } from "@/lib/waktu";

export const metadata: Metadata = { title: "Dasbor" };

const gabung = new Intl.ListFormat("id");
/** Persen lebar jalur untuk batang terpanjang, seperti di Figma. */
const BATANG_TERPANJANG = 87;
const tanda = (n: number, t: string) => (n ? `${t}${n}` : "0");
const namaKolom = (kolom: string) => KOLOM_PERBAIKAN[kolom as KolomPerbaikan];

/** Satu baris "Perlu tindakan". */
interface Tindakan {
  kunci: string;
  judul: string;
  sub: string;
  cap: StatusCap;
  href: string;
  tombol: string;
  /** Petak rumahnya di peta; null bila alamatnya di luar Blok A–F. */
  rumah: string | null;
}

export default async function Dasbor() {
  const { peran } = await wajibPeran(["Ketua RT", "Sekretaris RT"]);
  const waktu = await sekarang();
  const hariIni = tglWib(waktu);
  const denganRumah = { warga: { include: { kartu_keluarga: true } } } as const;
  const [data, kk, mutasi, pengajuan] = await Promise.all([
    dataRekap(),
    db.kartu_keluarga.findMany({ orderBy: { id_kk: "asc" }, include: { warga: { orderBy: { id_warga: "asc" } } } }),
    db.mutasi.findMany({ orderBy: { id_mutasi: "asc" }, include: denganRumah }),
    db.pengajuan_perbaikan.findMany({
      where: { status_pengajuan: "Diajukan" },
      orderBy: { tenggat_pada: "asc" },
      include: denganRumah,
    }),
  ]);

  const aktif = data.warga.filter((w) => w.status_warga === "Aktif");
  const daftarUsia = aktif.map((w) => usia(w.tanggal_lahir, hariIni));
  const jumlahKK = new Set(aktif.map((w) => w.id_kk)).size;
  const antrean = mutasi.filter((m) => m.status_verifikasi === "Diajukan");
  const jenisAntrean = [...new Set(antrean.map((m) => m.jenis_mutasi.toLowerCase()))];

  const tindakan: Tindakan[] =
    peran === "Ketua RT"
      ? antrean.map((m) => ({
          kunci: `m${m.id_mutasi}`,
          judul: `${m.jenis_mutasi} · ${m.warga.nama_lengkap}`,
          sub: `${rumah(m.warga.kartu_keluarga)} · ${m.jenis_mutasi.toLowerCase()} ${tglPendek(tglDariDb(m.tanggal_peristiwa))}`,
          cap: "Menunggu",
          href: `/verifikasi?id=${m.id_mutasi}`,
          tombol: "Tinjau",
          rumah: kunciRumah(m.warga.kartu_keluarga),
        }))
      : [
          ...pengajuan.map((p) => ({
            kunci: `p${p.id_pengajuan}`,
            judul: `Pengajuan perbaikan · ${p.warga.nama_lengkap}`,
            sub: `${namaKolom(p.kolom_data)} · ${sisaWaktu(p.tenggat_pada, waktu).toLowerCase()}`,
            cap: "Diajukan" as const,
            href: `/pengajuan?id=${p.id_pengajuan}`,
            tombol: "Proses",
            rumah: kunciRumah(p.warga.kartu_keluarga),
          })),
          ...mutasi
            .filter(
              (m) =>
                m.status_verifikasi === "Ditolak" &&
                !mutasi.some((x) => x.id_warga === m.id_warga && x.id_mutasi > m.id_mutasi),
            )
            .map((m) => ({
              kunci: `t${m.id_mutasi}`,
              judul: `Mutasi ditolak · ${m.warga.nama_lengkap}`,
              sub: m.catatan_verifikasi ?? "",
              cap: "Ditolak" as const,
              href: `/mutasi/${m.id_mutasi}/ulang`,
              tombol: "Ajukan ulang",
              rumah: kunciRumah(m.warga.kartu_keluarga),
            })),
        ];
  const jumlahDitolak = tindakan.filter((t) => t.cap === "Ditolak").length;
  const ringkasan =
    peran === "Ketua RT"
      ? `${antrean.length} mutasi`
      : [`${pengajuan.length} pengajuan`, jumlahDitolak && `${jumlahDitolak} mutasi ditolak`].filter(Boolean).join(", ");

  const peta = susunPeta(
    kk.map((k) => ({
      id: k.id_kk,
      alamat: k.alamat,
      nomor_rumah: k.nomor_rumah,
      nomor: samar(k.no_kk),
      kepala: kepala(k.warga)?.nama_lengkap,
      aktif: k.warga.filter((w) => w.status_warga === "Aktif").length,
      nonaktif: k.status_kk === "Nonaktif",
      menunggu: antrean
        .filter((m) => m.warga.id_kk === k.id_kk)
        .map((m) => ({ id: m.id_mutasi, teks: `${m.warga.nama_lengkap} (${m.jenis_mutasi.toLowerCase()})` })),
      pengajuan: pengajuan
        .filter((p) => p.warga.id_kk === k.id_kk)
        .map((p) => ({ id: p.id_pengajuan, teks: `${namaKolom(p.kolom_data)} (${p.warga.nama_lengkap})` })),
    })),
  );

  // Bulan terakhir yang punya mutasi Disetujui; bila belum ada, bulan berjalan.
  const semuaBulan = daftarBulan(hariIni);
  const berjalan = semuaBulan[semuaBulan.length - 1];
  const bulanMutasi =
    semuaBulan.findLast(({ y, m }) =>
      data.mutasi.some((x) => x.status_verifikasi === "Disetujui" && x.tanggal_peristiwa.startsWith(periode(y, m))),
    ) ?? berjalan;
  const r = rekap(data, bulanMutasi.y, bulanMutasi.m, hariIni);

  return (
    <>
      <KepalaHalaman judul="Dasbor" sub={`Kondisi data warga per ${hariTanggal(hariIni)}`}>
        <Tautan href={`/laporan?bulan=${periode(berjalan.y, berjalan.m)}`} className="teks-tebal inline-flex items-center gap-[8px] rounded-[8px] border border-garis-kuat bg-permukaan px-[14px] py-[9px] hover:bg-permukaan-2">
          <Calendar size={16} className="text-teks-2" aria-hidden />
          {namaBulan(berjalan.y, berjalan.m)}
        </Tautan>
      </KepalaHalaman>

      <div className="grid gap-[12px] @min-[440px]/isi:grid-cols-2 @min-[860px]/isi:grid-cols-4 @min-[860px]/isi:gap-[20px]">
        <KartuAngka
          judul="Warga aktif"
          nilai={aktif.length}
          catatan={`${aktif.filter((w) => w.jenis_kelamin === "L").length} laki-laki · ${aktif.filter((w) => w.jenis_kelamin === "P").length} perempuan`}
        />
        <KartuAngka judul="Kartu keluarga" nilai={jumlahKK} catatan={`${kk.length} tercatat, ${kk.length - jumlahKK} tanpa warga aktif`} />
        <KartuAngka
          judul="Menunggu verifikasi"
          nilai={antrean.length}
          catatan={jenisAntrean.length ? `Mutasi ${gabung.format(jenisAntrean)}` : "Tidak ada mutasi"}
        />
        <KartuAngka judul="Pengajuan perbaikan" nilai={pengajuan.length} catatan="Diproses Sekretaris RT" />
      </div>

      <PetaBlok {...peta} awal={tindakan.at(0)?.rumah ?? undefined} peran={peran}>
        <section className="kartu" aria-labelledby="judul-tindakan">
          <div className="flex items-center justify-between gap-[12px] border-b border-garis pb-[12px]">
            <h2 id="judul-tindakan" className="teks-h3">Perlu tindakan</h2>
            {tindakan.length > 0 && <span className="teks-kecil text-teks-2">{ringkasan}</span>}
          </div>
          {tindakan.length ? (
            <ul className="divide-y divide-garis">
              {tindakan.map((t) => (
                <li key={t.kunci} className="flex items-center justify-between gap-[12px] pt-[15px] pb-[20px] last:pb-0">
                  <div className="min-w-0">
                    <p className="teks-tebal break-words">{t.judul}</p>
                    <p className="teks-kecil mt-[2px] break-words text-teks-2">{t.sub}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end">
                    <CapStatus status={t.cap} />
                    <Tautan href={t.href} aria-label={`${t.tombol} ${t.judul}`} className={kelasTombol("teks")}>
                      {t.tombol}
                    </Tautan>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="pt-[14px] text-teks-2">
              {peran === "Ketua RT"
                ? "Tidak ada mutasi yang menunggu verifikasi."
                : "Tidak ada pekerjaan yang perlu ditindaklanjuti."}
            </p>
          )}
        </section>
      </PetaBlok>

      <div className="grid gap-[24px] @min-[760px]/isi:grid-cols-2">
        <section className="kartu">
          <h2 className="teks-h3">Komposisi usia warga aktif</h2>
          <dl className="mt-[14px] flex flex-col gap-[14px]">
            {(
              [
                ["0–17 tahun", daftarUsia.filter((u) => u < 18).length],
                ["18–59 tahun", daftarUsia.filter((u) => u >= 18 && u < 60).length],
                ["60+ tahun", daftarUsia.filter((u) => u >= 60).length],
              ] as const
            ).map(([label, n], _, semua) => (
              <div key={label} className="grid grid-cols-[96px_minmax(0,1fr)_36px] items-center gap-[12px]">
                <dt className="text-teks-2">{label}</dt>
                <dd className="order-last text-right font-mono text-[13px] font-medium">{n}</dd>
                <div aria-hidden className="h-[12px] rounded-[3px] bg-latar">
                  <div
                    className="h-full rounded-[3px] bg-hijau-buku"
                    style={{ width: `${(n / Math.max(1, ...semua.map((s) => s[1]))) * BATANG_TERPANJANG}%` }}
                  />
                </div>
              </div>
            ))}
          </dl>
        </section>
        <section className="kartu">
          <div className="flex items-center justify-between gap-[12px]">
            <h2 className="teks-h3">Mutasi {namaBulan(bulanMutasi.y, bulanMutasi.m)}</h2>
            <Tautan href={`/laporan?bulan=${periode(bulanMutasi.y, bulanMutasi.m)}`} className={kelasTombol("teks")}>
              Buka laporan
            </Tautan>
          </div>
          <dl>
            <BarisMutasi label="Lahir">{tanda(r.lahir, "+")}</BarisMutasi>
            <BarisMutasi label="Datang">{tanda(r.datang, "+")}</BarisMutasi>
            <BarisMutasi label="Meninggal">{tanda(r.meninggal, "−")}</BarisMutasi>
            <BarisMutasi label="Pindah">{tanda(r.pindah, "−")}</BarisMutasi>
          </dl>
        </section>
      </div>
    </>
  );
}

function KartuAngka({ judul, nilai, catatan }: { judul: string; nilai: number; catatan: string }) {
  return (
    <section data-kartu={nilai} className="rounded-[14px] border border-garis bg-permukaan p-[20px]">
      <h2 className="teks-kecil text-teks-2">{judul}</h2>
      <p className="teks-angka-besar mt-[2px]">{angka(nilai)}</p>
      <p className="teks-kecil mt-[2px] text-teks-3">{catatan}</p>
    </section>
  );
}

function BarisMutasi({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex justify-between border-b border-garis py-[11px]">
      <dt className="text-teks-2">{label}</dt>
      <dd className="font-mono text-[13px] font-medium">{children}</dd>
    </div>
  );
}
