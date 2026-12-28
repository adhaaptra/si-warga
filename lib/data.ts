import { db, type Tx } from "@/lib/db";
import { tglDariDb } from "@/lib/format";
import { kepala, rumah } from "@/lib/peta";
import type { DataRekap } from "@/lib/rekap";
import { samar } from "@/lib/samar";

export { BLOK, blokDari, blokSah, kepala, rumah, type Blok } from "@/lib/peta";

/** Urutan nama seperti prototipe lama: localeCompare 'id'. */
export const urutNama = new Intl.Collator("id").compare;

export interface OpsiKK {
  nilai: string;
  /** "9900********1001 · Blok A No. 5 · Budi Santoso" */
  label: string;
  nomor: string;
  rumah: string;
}

/** Pilihan KK untuk formulir: KK Aktif, ditambah KK yang sedang dipakai warga itu. */
export async function pilihanKK(idSekarang?: number): Promise<OpsiKK[]> {
  const daftar = await db.kartu_keluarga.findMany({
    where: { OR: [{ status_kk: "Aktif" }, ...(idSekarang ? [{ id_kk: idSekarang }] : [])] },
    orderBy: { id_kk: "asc" },
    include: { warga: { orderBy: { id_warga: "asc" } } },
  });
  return daftar.map((k) => {
    const nomor = samar(k.no_kk);
    const nama = kepala(k.warga)?.nama_lengkap;
    return {
      nilai: String(k.id_kk),
      label: [nomor, rumah(k), nama].filter(Boolean).join(" · "),
      nomor,
      rumah: rumah(k),
    };
  });
}

/** Data mentah untuk rekap(): laporan, PDF, dan dasbor. */
export async function dataRekap(): Promise<DataRekap> {
  const [warga, mutasi] = await Promise.all([
    db.warga.findMany({
      select: { id_warga: true, id_kk: true, jenis_kelamin: true, tanggal_lahir: true, status_warga: true },
    }),
    db.mutasi.findMany({
      select: { id_warga: true, jenis_mutasi: true, tanggal_peristiwa: true, status_verifikasi: true },
      orderBy: { id_mutasi: "asc" },
    }),
  ]);
  return {
    warga: warga.map((w) => ({ ...w, tanggal_lahir: tglDariDb(w.tanggal_lahir) })),
    mutasi: mutasi.map((m) => ({ ...m, tanggal_peristiwa: tglDariDb(m.tanggal_peristiwa) })),
  };
}

/** Mutasi Ditolak yang belum diajukan ulang (belum ada mutasi lebih baru untuk warga yang sama). */
export async function mutasiUntukDiulang(tx: Tx, id_mutasi: number) {
  const m = await tx.mutasi.findUnique({ where: { id_mutasi }, include: { warga: true } });
  if (m?.status_verifikasi !== "Ditolak") return null;
  const lebihBaru = await tx.mutasi.count({ where: { id_warga: m.id_warga, id_mutasi: { gt: id_mutasi } } });
  return lebihBaru ? null : m;
}
