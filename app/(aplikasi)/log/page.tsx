import type { Metadata } from "next";
import { Halaman, letakHalaman } from "@/components/ui/Halaman";
import { KepalaHalaman } from "@/components/ui/KepalaHalaman";
import { SaringUrl } from "@/components/ui/Saring";
import { Tabel } from "@/components/ui/Tabel";
import { wajibPeran } from "@/lib/akses";
import { tautan } from "@/lib/cari";
import { db } from "@/lib/db";
import { waktuPendek } from "@/lib/format";
import { AKSI_LOG } from "@/lib/konstanta";

export const metadata: Metadata = { title: "Log Aktivitas" };

const PER_HALAMAN = 25;

export default async function LogAktivitas({ searchParams }: PageProps<"/log">) {
  await wajibPeran(["Ketua RT"]);
  const param = await searchParams;
  const aksi = AKSI_LOG.find((a) => a === param.aksi);
  const where = { aksi };
  const letak = letakHalaman(await db.log_aktivitas.count({ where }), param.hal, PER_HALAMAN);
  const daftar = await db.log_aktivitas.findMany({
    where,
    orderBy: { id_log: "desc" },
    skip: (letak.hal - 1) * PER_HALAMAN,
    take: PER_HALAMAN,
    include: { pengguna: { select: { username: true, peran: true } } },
  });

  return (
    <>
      <KepalaHalaman judul="Log aktivitas" sub="Dicatat otomatis oleh sistem dan tidak dapat diubah.">
        <SaringUrl id="f-aksi" nama="aksi" label="Filter aksi" nilai={aksi ?? ""} opsi={[["", "Aksi: Semua"], ...AKSI_LOG]} />
      </KepalaHalaman>
      <Tabel
        id="tabel-log"
        baris={daftar}
        kunci={(l) => Number(l.id_log)}
        kosong="Data tidak ditemukan."
        kolom={[
          { judul: "Waktu", isi: (l) => waktuPendek(l.waktu) },
          { judul: "Pengguna", isi: (l) => `${l.pengguna.username} (${l.pengguna.peran})`, gaya: "break-words" },
          { judul: "Aksi", isi: (l) => l.aksi, gaya: "font-semibold" },
          { judul: "Entitas", isi: (l) => l.entitas, gaya: "teks-mono break-all" },
          { judul: "ID entitas", isi: (l) => l.id_entitas, gaya: "teks-mono", kanan: true },
        ]}
        kaki={
          letak.maks > 1 ? (
            <Halaman potongan={letak} satuan="catatan" tautan={(hal) => tautan("/log", { aksi, hal })} />
          ) : (
            <p className="teks-kecil px-[16px] py-[14px] text-teks-2">
              Menampilkan {letak.total} catatan · {PER_HALAMAN} catatan per halaman
            </p>
          )
        }
      />
    </>
  );
}
