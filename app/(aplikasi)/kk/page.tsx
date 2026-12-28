import type { Metadata } from "next";
import { Search } from "lucide-react";
import { cariKK } from "./aksi";
import { CapStatus, type StatusCap } from "@/components/ui/CapStatus";
import { Halaman, potong } from "@/components/ui/Halaman";
import { KepalaHalaman } from "@/components/ui/KepalaHalaman";
import { FormCari, IngatDaftar } from "@/components/ui/Saring";
import { TabBlok } from "@/components/ui/TabBlok";
import { Tabel } from "@/components/ui/Tabel";
import { Tautan } from "@/components/ui/Tautan";
import { kelasTombol, Tombol } from "@/components/ui/Tombol";
import { wajibPeran } from "@/lib/akses";
import { bacaCari, tautan } from "@/lib/cari";
import { blokDari, blokSah, kepala, rumah } from "@/lib/data";
import { db } from "@/lib/db";
import { angka } from "@/lib/format";
import { samar } from "@/lib/samar";

export const metadata: Metadata = { title: "Data KK" };

const PER_HALAMAN = 20;

export default async function DataKK({ searchParams }: PageProps<"/kk">) {
  await wajibPeran(["Sekretaris RT"]);
  const param = await searchParams;
  const blok = blokSah(param.blok);
  const kata = await bacaCari("kk");

  const [semua, kedatangan] = await Promise.all([
    db.kartu_keluarga.findMany({
      orderBy: { id_kk: "asc" },
      include: { warga: { orderBy: { id_warga: "asc" } } },
    }),
    db.mutasi.findMany({
      where: { status_verifikasi: "Diajukan", jenis_mutasi: "Datang" },
      include: { warga: true },
    }),
  ]);
  const q = kata.toLowerCase();
  const daftar = semua
    .map((k) => ({
      ...k,
      kepala: kepala(k.warga)?.nama_lengkap,
      aktif: k.warga.filter((w) => w.status_warga === "Aktif").length,
    }))
    .filter((k) => !blok || blokDari(k.alamat) === blok)
    .filter(
      (k) =>
        k.no_kk.includes(q) || rumah(k).toLowerCase().includes(q) || (k.kepala?.toLowerCase().includes(q) ?? false),
    );
  const potongan = potong(daftar, param.hal, PER_HALAMAN);
  const belumAktif = potongan.tampak
    .filter((k) => k.aktif === 0)
    .flatMap((k) => kedatangan.filter((m) => m.warga.id_kk === k.id_kk).map((m) => ({ k, nama: m.warga.nama_lengkap })));

  return (
    <>
      <KepalaHalaman judul="Data KK" sub={`${angka(semua.length)} kartu keluarga tercatat`}>
        <Tautan href="/kk/baru" className={kelasTombol()}>
          Tambah KK
        </Tautan>
      </KepalaHalaman>
      <IngatDaftar daftar="kk" />
      <FormCari aksi={cariKK}>
        <div className="relative min-w-[220px] flex-1">
          <Search size={18} aria-hidden className="absolute top-[13px] left-[14px] text-teks-2" />
          <input
            id="q-kk" name="q" defaultValue={kata} aria-label="Kata kunci pencarian" autoComplete="off"
            placeholder="Cari nomor KK, alamat, atau kepala keluarga…" className="kotak-isian pl-[42px]"
          />
        </div>
        <input type="hidden" name="blok" value={blok ?? ""} />
        <Tombol tipe="sekunder">Cari</Tombol>
      </FormCari>
      <TabBlok aktif={blok} tautan={(b) => tautan("/kk", { blok: b })}>
        <Tabel
          id="tabel-kk"
          className="@min-[1000px]/isi:rounded-l-none"
          baris={potongan.tampak}
          kunci={(k) => k.id_kk}
          kosong="Data tidak ditemukan."
          kolom={[
            { judul: "Nomor KK", isi: (k) => samar(k.no_kk), gaya: "teks-mono" },
            { judul: "Alamat", isi: rumah },
            { judul: "Kepala keluarga", isi: (k) => k.kepala ?? "-", gaya: "font-semibold" },
            { judul: "Anggota aktif", isi: (k) => k.aktif, gaya: "teks-mono", kanan: true },
            { judul: "Status", isi: (k) => <CapStatus status={k.status_kk as StatusCap} /> },
            {
              judul: "Aksi",
              gaya: "teks-tebal flex gap-[16px] text-hijau-buku",
              isi: (k) => (
                <>
                  <Tautan href={`/kk/${k.id_kk}`} className="hover:underline">Lihat</Tautan>
                  <Tautan href={`/kk/${k.id_kk}/ubah`} className="hover:underline">Ubah</Tautan>
                </>
              ),
            },
          ]}
          kaki={
            <Halaman
              potongan={potongan}
              satuan={blok ? `KK di Blok ${blok}` : "KK"}
              tautan={(hal) => tautan("/kk", { blok, hal })}
            />
          }
        />
      </TabBlok>
      <p className="teks-kecil text-teks-3">
        Anggota aktif dihitung dari warga berstatus Aktif.
        {belumAktif.map(({ k, nama }) => (
          <span key={k.id_kk}>
            {" "}
            KK {samar(k.no_kk)} belum punya anggota aktif karena kedatangan {nama} masih menunggu verifikasi.
          </span>
        ))}
      </p>
    </>
  );
}
