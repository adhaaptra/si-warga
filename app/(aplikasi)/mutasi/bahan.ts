import type { OpsiWargaKeluar } from "./FormMutasi";
import { pilihanKK, rumah, urutNama, type OpsiKK } from "@/lib/data";
import { db } from "@/lib/db";
import { tglWib } from "@/lib/format";
import { samar } from "@/lib/samar";
import { sekarang } from "@/lib/waktu";

interface BahanFormMutasi {
  opsiKK: OpsiKK[];
  opsiWarga: OpsiWargaKeluar[];
  hariIni: string;
}

/** Pilihan untuk FormMutasi. Warga yang bisa keluar: Aktif dan tidak sedang menunggu verifikasi. */
export async function bahanFormMutasi(idKKSekarang?: number): Promise<BahanFormMutasi> {
  const [opsiKK, warga, waktu] = await Promise.all([
    pilihanKK(idKKSekarang),
    db.warga.findMany({
      where: { status_warga: "Aktif", mutasi: { none: { status_verifikasi: "Diajukan" } } },
      orderBy: { id_warga: "asc" },
      include: { kartu_keluarga: true },
    }),
    sekarang(),
  ]);
  const opsiWarga = warga
    .toSorted((a, b) => urutNama(a.nama_lengkap, b.nama_lengkap))
    .map((w) => ({
      nilai: String(w.id_warga),
      label: `${w.nama_lengkap} · ${samar(w.nik)}`,
      nama: w.nama_lengkap,
      nomorKK: samar(w.kartu_keluarga.no_kk),
      rumah: rumah(w.kartu_keluarga),
      hubungan: w.hubungan_keluarga,
    }));
  return { opsiKK, opsiWarga, hariIni: tglWib(waktu) };
}
