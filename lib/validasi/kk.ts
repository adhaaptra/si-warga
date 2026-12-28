import { z } from "zod";
import type { Tx } from "@/lib/db";
import { PANJANG_MAKS, STATUS_KK } from "@/lib/konstanta";
import { galatDari, maksimal, type Periksa } from "@/lib/validasi/umum";

export const KOLOM_KK = ["no_kk", "alamat", "nomor_rumah", "status_kk"] as const;

const skemaKK = z.object({
  no_kk: z.string().regex(/^\d{16}$/, "Nomor KK harus 16 digit angka."),
  alamat: z.string().min(1, "Alamat wajib diisi.").max(PANJANG_MAKS.alamat, maksimal(PANJANG_MAKS.alamat)),
  nomor_rumah: z
    .string()
    .min(1, "Nomor rumah wajib diisi.")
    .max(PANJANG_MAKS.nomor_rumah, maksimal(PANJANG_MAKS.nomor_rumah)),
  status_kk: z.enum(STATUS_KK, "Pilih status KK."),
});

export type DataKK = z.infer<typeof skemaKK>;

/** Aturan form-kk di prototipe lama. idSendiri null berarti KK baru, yang selalu berstatus Aktif. */
export async function periksaKK(
  tx: Tx,
  isian: Record<(typeof KOLOM_KK)[number], string>,
  idSendiri: number | null,
): Promise<Periksa<DataKK>> {
  const hasil = skemaKK.safeParse(idSendiri === null ? { ...isian, status_kk: "Aktif" } : isian);
  const galat = hasil.success ? {} : galatDari(hasil.error);
  if (!galat.no_kk) {
    const kembar = await tx.kartu_keluarga.findUnique({ where: { no_kk: isian.no_kk } });
    if (kembar && kembar.id_kk !== idSendiri) return { galat: { ...galat, no_kk: "Nomor KK sudah terdaftar." } };
  }
  return hasil.success ? { data: hasil.data } : { galat };
}
