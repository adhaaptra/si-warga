"use server";

import { redirect } from "next/navigation";
import { wajibPeran } from "@/lib/akses";
import { setCari, tautan } from "@/lib/cari";
import { blokSah } from "@/lib/data";
import { db, idBaru } from "@/lib/db";
import { tglWib } from "@/lib/format";
import { setKilat } from "@/lib/kilat";
import { JENIS_KELAMIN, STATUS_WARGA, type HasilAksi } from "@/lib/konstanta";
import { catatLog } from "@/lib/log";
import { bacaForm, ditolak } from "@/lib/validasi/umum";
import { KOLOM_WARGA, periksaWarga } from "@/lib/validasi/warga";
import { sekarang } from "@/lib/waktu";

export async function cariWarga(form: FormData): Promise<void> {
  await wajibPeran(["Sekretaris RT", "Ketua RT"]);
  const { q, st, jk, blok } = bacaForm(form, ["q", "st", "jk", "blok"]);
  await setCari("warga", q);
  redirect(
    tautan("/warga", {
      blok: blokSah(blok),
      st: STATUS_WARGA.find((s) => s === st),
      jk: JENIS_KELAMIN.find((j) => j === jk),
    }),
  );
}

/** id null berarti data awal warga baru, yang langsung berstatus Aktif. */
export async function simpanWarga(id: number | null, _sebelumnya: HasilAksi, form: FormData): Promise<HasilAksi> {
  const { id_pengguna } = await wajibPeran(["Sekretaris RT"]);
  const isian = bacaForm(form, KOLOM_WARGA);
  const waktu = await sekarang();

  const { galat, id_warga } = await db.$transaction(async (tx) => {
    const lama = id === null ? undefined : await tx.warga.findUniqueOrThrow({ where: { id_warga: id } });
    const { galat, data } = await periksaWarga(tx, isian, {
      sendiri: lama,
      nikBoleh: lama !== undefined && !lama.nik,
      hariIni: tglWib(waktu),
    });
    if (galat) return { galat };
    const id_warga = id ?? (await idBaru(tx, "warga"));
    if (lama) await tx.warga.update({ where: { id_warga }, data });
    else await tx.warga.create({ data: { ...data, id_warga, status_warga: "Aktif", dibuat_pada: waktu } });
    await catatLog(tx, { id_pengguna, aksi: lama ? "Ubah" : "Tambah", entitas: "WARGA", id_entitas: id_warga, waktu });
    return { id_warga };
  });
  if (galat) return ditolak(galat);

  if (id === null) {
    await setCari("warga", isian.nama_lengkap);
    await setKilat(`Data ${isian.nama_lengkap} tersimpan dan tampil pada daftar.`);
    redirect("/warga");
  }
  await setKilat(`Perubahan data ${isian.nama_lengkap} disimpan.`);
  redirect(`/warga/${id_warga}`);
}
