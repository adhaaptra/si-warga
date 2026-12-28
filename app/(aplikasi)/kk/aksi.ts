"use server";

import { redirect } from "next/navigation";
import { wajibPeran } from "@/lib/akses";
import { jalurDaftar, setCari, tautan } from "@/lib/cari";
import { blokSah } from "@/lib/data";
import { db, idBaru } from "@/lib/db";
import { setKilat } from "@/lib/kilat";
import type { HasilAksi } from "@/lib/konstanta";
import { catatLog } from "@/lib/log";
import { samar } from "@/lib/samar";
import { KOLOM_KK, periksaKK } from "@/lib/validasi/kk";
import { bacaForm, ditolak } from "@/lib/validasi/umum";
import { sekarang } from "@/lib/waktu";

export async function cariKK(form: FormData): Promise<void> {
  await wajibPeran(["Sekretaris RT"]);
  const { q, blok } = bacaForm(form, ["q", "blok"]);
  await setCari("kk", q);
  redirect(tautan("/kk", { blok: blokSah(blok) }));
}

/** id null berarti KK baru. */
export async function simpanKK(id: number | null, _sebelumnya: HasilAksi, form: FormData): Promise<HasilAksi> {
  const { id_pengguna } = await wajibPeran(["Sekretaris RT"]);
  const isian = bacaForm(form, KOLOM_KK);
  const waktu = await sekarang();

  const galat = await db.$transaction(async (tx) => {
    const { galat, data } = await periksaKK(tx, isian, id);
    if (galat) return galat;
    const id_kk = id ?? (await idBaru(tx, "kartu_keluarga"));
    if (id === null) await tx.kartu_keluarga.create({ data: { ...data, id_kk, dibuat_pada: waktu } });
    else await tx.kartu_keluarga.update({ where: { id_kk }, data });
    const aksi = id === null ? "Tambah" : "Ubah";
    await catatLog(tx, { id_pengguna, aksi, entitas: "KARTU_KELUARGA", id_entitas: id_kk, waktu });
    return null;
  });
  if (galat) return ditolak(galat);

  if (id === null) {
    await setCari("kk", isian.no_kk);
    await setKilat(`KK ${samar(isian.no_kk)} ditambahkan.`);
    redirect("/kk");
  }
  await setKilat("Perubahan KK disimpan.");
  redirect(await jalurDaftar("kk"));
}
