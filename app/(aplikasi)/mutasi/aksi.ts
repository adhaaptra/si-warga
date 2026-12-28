"use server";

import { redirect } from "next/navigation";
import { wajibPeran } from "@/lib/akses";
import { mutasiUntukDiulang } from "@/lib/data";
import { db, idBaru, type Tx } from "@/lib/db";
import { tglKeDb, tglWib } from "@/lib/format";
import { setKilat } from "@/lib/kilat";
import { JENIS_MUTASI, type HasilAksi, type JenisMutasi } from "@/lib/konstanta";
import { catatLog } from "@/lib/log";
import { bacaForm, ditolak, idDari, tanggalSah, type Galat } from "@/lib/validasi/umum";
import { KOLOM_WARGA, periksaWarga } from "@/lib/validasi/warga";
import { sekarang } from "@/lib/waktu";

const KOLOM_MUTASI = [...KOLOM_WARGA, "id_warga", "tanggal_peristiwa", "keterangan"] as const;
type IsianMutasi = Record<(typeof KOLOM_MUTASI)[number], string>;

function periksaTanggal(tanggal: string, hariIni: string): Galat {
  if (!tanggalSah(tanggal)) return { tanggal_peristiwa: "Tanggal peristiwa wajib diisi." };
  return tanggal > hariIni ? { tanggal_peristiwa: "Tanggal peristiwa tidak boleh di masa depan." } : {};
}

/** Pindah dan Meninggal: warga harus Aktif dan tidak sedang menunggu verifikasi. */
async function periksaWargaKeluar(tx: Tx, isian: IsianMutasi): Promise<Galat> {
  const id_warga = idDari(isian.id_warga);
  const w = id_warga && (await tx.warga.findUnique({ where: { id_warga } }));
  if (!w) return { id_warga: "Pilih warga." };
  if (w.status_warga !== "Aktif") return { id_warga: "Warga ini tidak berstatus Aktif." };
  const menunggu = await tx.mutasi.count({ where: { id_warga, status_verifikasi: "Diajukan" } });
  return menunggu ? { id_warga: "Warga ini masih memiliki mutasi yang menunggu verifikasi." } : {};
}

/** idUlang diisi untuk pengajuan ulang mutasi Ditolak; mutasi lamanya tetap tersimpan. */
export async function ajukanMutasi(
  jenisDiminta: JenisMutasi,
  idUlang: number | null,
  _sebelumnya: HasilAksi,
  form: FormData,
): Promise<HasilAksi> {
  const { id_pengguna } = await wajibPeran(["Sekretaris RT"]);
  const asli = bacaForm(form, KOLOM_MUTASI);
  const waktu = await sekarang();
  const hariIni = tglWib(waktu);

  const hasil = await db.$transaction(async (tx): Promise<{ galat?: Galat; pesan?: string }> => {
    const ulang = idUlang === null ? null : await mutasiUntukDiulang(tx, idUlang);
    const jenis = ulang ? ulang.jenis_mutasi : JENIS_MUTASI.find((j) => j === jenisDiminta);
    if (!jenis || (idUlang !== null && !ulang)) return {};

    const lahir = jenis === "Lahir";
    const isian = lahir ? { ...asli, tanggal_lahir: asli.tanggal_peristiwa } : asli;
    const galatTanggal = periksaTanggal(isian.tanggal_peristiwa, hariIni);
    let id_warga: number;

    if (lahir || jenis === "Datang") {
      const { galat, data } = await periksaWarga(tx, isian, {
        sendiri: ulang?.warga,
        nikBoleh: lahir,
        tanpaTanggal: lahir,
        hariIni,
      });
      if (galat || Object.keys(galatTanggal).length) return { galat: { ...galat, ...galatTanggal } };
      id_warga = ulang?.id_warga ?? (await idBaru(tx, "warga"));
      if (ulang) await tx.warga.update({ where: { id_warga }, data });
      else await tx.warga.create({ data: { ...data, id_warga, status_warga: "Menunggu", dibuat_pada: waktu } });
    } else {
      const galat = { ...(await periksaWargaKeluar(tx, isian)), ...galatTanggal };
      if (Object.keys(galat).length) return { galat };
      id_warga = Number(isian.id_warga);
    }

    const id_mutasi = await idBaru(tx, "mutasi");
    const { warga } = await tx.mutasi.create({
      data: {
        id_mutasi, id_warga, id_pencatat: id_pengguna, jenis_mutasi: jenis,
        tanggal_peristiwa: tglKeDb(isian.tanggal_peristiwa), keterangan: isian.keterangan,
        status_verifikasi: "Diajukan", dibuat_pada: waktu,
      },
      include: { warga: true },
    });
    await catatLog(tx, { id_pengguna, aksi: "Tambah", entitas: "MUTASI", id_entitas: id_mutasi, waktu });
    return {
      pesan: `Mutasi ${jenis.toLowerCase()} atas nama ${warga.nama_lengkap} tersimpan berstatus Diajukan dan masuk antrean Ketua RT.`,
    };
  });

  if (hasil.galat) return ditolak(hasil.galat);
  if (hasil.pesan) await setKilat(hasil.pesan);
  redirect("/mutasi/riwayat");
}
