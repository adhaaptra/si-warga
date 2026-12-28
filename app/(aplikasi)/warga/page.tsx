import type { Metadata } from "next";
import { Search } from "lucide-react";
import { cariWarga } from "./aksi";
import { CapStatus, type StatusCap } from "@/components/ui/CapStatus";
import { Halaman, potong } from "@/components/ui/Halaman";
import { KepalaHalaman } from "@/components/ui/KepalaHalaman";
import { FormCari, IngatDaftar, SaringKirim } from "@/components/ui/Saring";
import { TabBlok } from "@/components/ui/TabBlok";
import { Tabel } from "@/components/ui/Tabel";
import { Tautan } from "@/components/ui/Tautan";
import { kelasTombol, Tombol } from "@/components/ui/Tombol";
import { wajibPeran } from "@/lib/akses";
import { bacaCari, tautan } from "@/lib/cari";
import { blokDari, blokSah, rumah, urutNama } from "@/lib/data";
import { db } from "@/lib/db";
import { angka } from "@/lib/format";
import { JENIS_KELAMIN, STATUS_WARGA } from "@/lib/konstanta";
import { samar } from "@/lib/samar";

export const metadata: Metadata = { title: "Data Warga" };

const PER_HALAMAN = 20;

export default async function DataWarga({ searchParams }: PageProps<"/warga">) {
  const { peran } = await wajibPeran(["Sekretaris RT", "Ketua RT"]);
  const bolehUbah = peran === "Sekretaris RT";
  const param = await searchParams;
  const blok = blokSah(param.blok);
  const st = STATUS_WARGA.find((s) => s === param.st);
  const jk = JENIS_KELAMIN.find((j) => j === param.jk);
  const kata = await bacaCari("warga");

  const semua = await db.warga.findMany({ orderBy: { id_warga: "asc" }, include: { kartu_keluarga: true } });
  const q = kata.toLowerCase().replace(/\s+/g, " ");
  const daftar = semua
    .filter((w) => (!st || w.status_warga === st) && (!jk || w.jenis_kelamin === jk))
    .filter((w) => !blok || blokDari(w.kartu_keluarga.alamat) === blok)
    .filter(
      (w) =>
        w.nama_lengkap.toLowerCase().includes(q) || (w.nik?.includes(q) ?? false) || w.kartu_keluarga.no_kk.includes(q),
    )
    .sort((a, b) => urutNama(a.nama_lengkap, b.nama_lengkap));
  const potongan = potong(daftar, param.hal, PER_HALAMAN);
  const aktif = semua.filter((w) => w.status_warga === "Aktif").length;

  return (
    <>
      <KepalaHalaman
        judul="Data Warga"
        sub={`${angka(semua.length)} data tercatat · ${angka(aktif)} berstatus Aktif${bolehUbah ? "" : " · mode baca"}`}
      >
        {bolehUbah && (
          <Tautan href="/warga/baru" className={kelasTombol()}>
            Tambah data awal
          </Tautan>
        )}
      </KepalaHalaman>
      <IngatDaftar daftar="warga" />
      <FormCari aksi={cariWarga}>
        <div className="relative min-w-[220px] flex-1">
          <Search size={18} aria-hidden className="absolute top-[13px] left-[14px] text-teks-2" />
          <input
            id="q-warga" name="q" defaultValue={kata} aria-label="Kata kunci pencarian" autoComplete="off"
            placeholder="Cari nama, NIK, atau nomor KK…" className="kotak-isian pl-[42px]"
          />
        </div>
        <SaringKirim id="f-st" name="st" label="Filter status" nilai={st ?? ""} kosong="Status: Semua" opsi={STATUS_WARGA} />
        <SaringKirim id="f-jkf" name="jk" label="Filter jenis kelamin" nilai={jk ?? ""} kosong="L/P: Semua" opsi={[["L", "Laki-laki"], ["P", "Perempuan"]]} />
        <input type="hidden" name="blok" value={blok ?? ""} />
        <Tombol tipe="sekunder">Cari</Tombol>
      </FormCari>
      <TabBlok aktif={blok} tautan={(b) => tautan("/warga", { blok: b, st, jk })}>
        <Tabel
          id="tabel-warga"
          className="@min-[1000px]/isi:rounded-l-none"
          baris={potongan.tampak}
          kunci={(w) => w.id_warga}
          kosong="Data tidak ditemukan."
          kolom={[
            {
              judul: "No.",
              gaya: "teks-mono text-teks-3",
              isi: (_, i) => String((potongan.hal - 1) * PER_HALAMAN + i + 1).padStart(2, "0"),
            },
            { judul: "Nama", isi: (w) => w.nama_lengkap, gaya: "font-semibold" },
            { judul: "NIK", isi: (w) => samar(w.nik), gaya: "teks-mono" },
            { judul: "Nomor KK", isi: (w) => samar(w.kartu_keluarga.no_kk), gaya: "teks-mono text-teks-2" },
            { judul: "Rumah", isi: (w) => rumah(w.kartu_keluarga), gaya: "text-teks-2" },
            { judul: "L/P", isi: (w) => w.jenis_kelamin, gaya: "text-teks-2" },
            { judul: "Status", isi: (w) => <CapStatus status={w.status_warga as StatusCap} /> },
            {
              judul: "Aksi",
              gaya: "teks-tebal flex gap-[16px] text-hijau-buku",
              isi: (w) => (
                <>
                  <Tautan href={`/warga/${w.id_warga}`} className="hover:underline">Lihat</Tautan>
                  {bolehUbah && <Tautan href={`/warga/${w.id_warga}/ubah`} className="hover:underline">Ubah</Tautan>}
                </>
              ),
            },
          ]}
          kaki={
            <Halaman
              potongan={potongan}
              satuan={blok ? `data di Blok ${blok}` : "data"}
              tautan={(hal) => tautan("/warga", { blok, st, jk, hal })}
            />
          }
        />
      </TabBlok>
      <p className="teks-kecil text-teks-3">
        NIK dan nomor KK disamarkan pada daftar. Nomor lengkap hanya tampil pada rincian warga.
      </p>
    </>
  );
}
