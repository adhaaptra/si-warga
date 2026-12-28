"use server";

import { redirect } from "next/navigation";
import { wajibPeran } from "@/lib/akses";
import { db } from "@/lib/db";
import { tglKeDb } from "@/lib/format";
import { setKilat } from "@/lib/kilat";
import type { HasilAksi } from "@/lib/konstanta";
import { catatLog } from "@/lib/log";
import type { Prisma } from "@/lib/prisma/client";
import { bacaForm, ditolak } from "@/lib/validasi/umum";
import { sekarang } from "@/lib/waktu";

export async function putuskanPengajuan(id_pengajuan: number, _sebelumnya: HasilAksi, form: FormData): Promise<HasilAksi> {
  const { id_pengguna } = await wajibPeran(["Sekretaris RT"]);
  const { keputusan, catatan } = bacaForm(form, ["keputusan", "catatan"]);
  const setuju = keputusan === "setujui";
  if (!setuju && keputusan !== "tolak") return {};
  if (!setuju && !catatan) return ditolak({ catatan: "Catatan wajib diisi jika pengajuan ditolak." });
  const waktu = await sekarang();

  const pesan = await db.$transaction(async (tx) => {
    const { count } = await tx.pengajuan_perbaikan.updateMany({
      where: { id_pengajuan, status_pengajuan: "Diajukan" },
      data: {
        status_pengajuan: setuju ? "Disetujui" : "Ditolak",
        catatan_proses: catatan || null,
        id_pemroses: id_pengguna,
        diproses_pada: waktu,
      },
    });
    if (!count) return null;
    await catatLog(tx, {
      id_pengguna, aksi: setuju ? "Setujui" : "Tolak", entitas: "PENGAJUAN_PERBAIKAN", id_entitas: id_pengajuan, waktu,
    });
    if (!setuju) return "Pengajuan ditolak. Warga dapat melihat catatan penolakan.";

    const p = await tx.pengajuan_perbaikan.findUniqueOrThrow({ where: { id_pengajuan } });
    const nilai = p.kolom_data === "tanggal_lahir" ? tglKeDb(p.nilai_usulan) : p.nilai_usulan;
    const w = await tx.warga.update({
      where: { id_warga: p.id_warga },
      // kolom_data sudah dibatasi enam kolom KOLOM_PERBAIKAN saat pengajuan disimpan.
      data: { [p.kolom_data]: nilai } as Prisma.wargaUncheckedUpdateInput,
    });
    return `Pengajuan disetujui dan data ${w.nama_lengkap} diperbarui.`;
  });

  if (pesan) await setKilat(pesan);
  redirect("/pengajuan");
}
