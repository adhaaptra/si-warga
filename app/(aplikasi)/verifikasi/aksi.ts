"use server";

import { redirect } from "next/navigation";
import { wajibPeran } from "@/lib/akses";
import { db } from "@/lib/db";
import { setKilat } from "@/lib/kilat";
import type { HasilAksi, JenisMutasi } from "@/lib/konstanta";
import { catatLog } from "@/lib/log";
import { bacaForm, ditolak } from "@/lib/validasi/umum";
import { sekarang } from "@/lib/waktu";

const STATUS_SETELAH_DISETUJUI: Readonly<Record<JenisMutasi, string>> = {
  Lahir: "Aktif",
  Datang: "Aktif",
  Pindah: "Pindah",
  Meninggal: "Meninggal",
};

export async function putuskanMutasi(id_mutasi: number, _sebelumnya: HasilAksi, form: FormData): Promise<HasilAksi> {
  const { id_pengguna } = await wajibPeran(["Ketua RT"]);
  const { keputusan, catatan } = bacaForm(form, ["keputusan", "catatan"]);
  const setuju = keputusan === "setujui";
  if (!setuju && keputusan !== "tolak") return {};
  if (!setuju && !catatan) return ditolak({ catatan: "Catatan wajib diisi jika mutasi ditolak." });
  const waktu = await sekarang();

  const pesan = await db.$transaction(async (tx) => {
    // Syarat Diajukan ada di perintah tulisnya, supaya dua keputusan bersamaan tidak saling menimpa.
    const { count } = await tx.mutasi.updateMany({
      where: { id_mutasi, status_verifikasi: "Diajukan" },
      data: {
        status_verifikasi: setuju ? "Disetujui" : "Ditolak",
        catatan_verifikasi: catatan || null,
        id_verifikator: id_pengguna,
        diverifikasi_pada: waktu,
      },
    });
    if (!count) return null;
    const m = await tx.mutasi.findUniqueOrThrow({ where: { id_mutasi }, include: { warga: true } });
    const status = setuju ? STATUS_SETELAH_DISETUJUI[m.jenis_mutasi as JenisMutasi] : m.warga.status_warga;
    if (setuju) await tx.warga.update({ where: { id_warga: m.id_warga }, data: { status_warga: status } });
    await catatLog(tx, {
      id_pengguna, aksi: setuju ? "Setujui" : "Tolak", entitas: "MUTASI", id_entitas: id_mutasi, waktu,
    });
    const subjek = `Mutasi ${m.jenis_mutasi.toLowerCase()} ${m.warga.nama_lengkap}`;
    return setuju ? `${subjek} disetujui. Status warga menjadi ${status}.` : `${subjek} ditolak. Status warga tetap ${status}.`;
  });

  if (pesan) await setKilat(pesan);
  redirect(`/verifikasi?id=${id_mutasi}`);
}
