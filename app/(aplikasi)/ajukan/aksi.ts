"use server";

import { redirect } from "next/navigation";
import { wajibPeran } from "@/lib/akses";
import { db, idBaru } from "@/lib/db";
import { tglWib } from "@/lib/format";
import { TENGGAT_PENGAJUAN_MS, type HasilAksi, type KolomPerbaikan } from "@/lib/konstanta";
import { catatLog } from "@/lib/log";
import { KOLOM_AJUKAN, nilaiPerbaikan, periksaPengajuan } from "@/lib/validasi/pengajuan";
import { bacaForm, ditolak, idDari } from "@/lib/validasi/umum";
import { sekarang } from "@/lib/waktu";

export async function kirimPengajuan(_sebelumnya: HasilAksi, form: FormData): Promise<HasilAksi> {
  const saya = await wajibPeran(["Warga"]);
  const isian = bacaForm(form, KOLOM_AJUKAN);
  const waktu = await sekarang();

  const { gagal, id_pengajuan } = await db.$transaction(
    async (tx): Promise<{ gagal?: HasilAksi; id_pengajuan?: number }> => {
      const diri = await tx.warga.findUniqueOrThrow({ where: { id_warga: saya.id_warga } });
      const id_warga = idDari(isian.anggota);
      const target = id_warga ? await tx.warga.findUnique({ where: { id_warga } }) : null;
      if (target && (target.id_kk !== diri.id_kk || target.status_warga !== "Aktif")) {
        return {
          gagal: { pesan: "Akses ditolak. Anda hanya dapat mengajukan perbaikan untuk anggota KK sendiri." },
        };
      }
      const kini = target && nilaiPerbaikan(target);
      const galat = periksaPengajuan(isian, kini, tglWib(waktu));
      if (!target || !kini || Object.keys(galat).length) return { gagal: ditolak(galat) };

      const id_pengajuan = await idBaru(tx, "pengajuan_perbaikan");
      await tx.pengajuan_perbaikan.create({
        data: {
          id_pengajuan,
          id_warga: target.id_warga,
          id_pengaju: saya.id_pengguna,
          kolom_data: isian.kolom,
          nilai_lama: kini[isian.kolom as KolomPerbaikan],
          nilai_usulan: isian.nilai,
          alasan: isian.alasan,
          status_pengajuan: "Diajukan",
          diajukan_pada: waktu,
          tenggat_pada: new Date(waktu.getTime() + TENGGAT_PENGAJUAN_MS),
        },
      });
      await catatLog(tx, {
        id_pengguna: saya.id_pengguna, aksi: "Tambah", entitas: "PENGAJUAN_PERBAIKAN", id_entitas: id_pengajuan, waktu,
      });
      return { id_pengajuan };
    },
  );

  if (gagal) return gagal;
  redirect(`/ajukan?terkirim=${id_pengajuan}`);
}
