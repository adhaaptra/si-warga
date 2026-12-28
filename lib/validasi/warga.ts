import { z } from "zod";
import { kepala } from "@/lib/data";
import type { Tx } from "@/lib/db";
import { tglDariDb, tglKeDb } from "@/lib/format";
import { HUBUNGAN_KELUARGA, JENIS_KELAMIN, PANJANG_MAKS, STATUS_PERKAWINAN } from "@/lib/konstanta";
import type { warga } from "@/lib/prisma/client";
import {
  galatDari, idDari, maksimal, PESAN_HP, POLA_HP, POLA_NAMA, tanggalSah, type Galat, type Periksa,
} from "@/lib/validasi/umum";

export const KOLOM_WARGA = [
  "nama_lengkap", "nik", "id_kk", "jenis_kelamin", "tempat_lahir",
  "tanggal_lahir", "status_perkawinan", "hubungan_keluarga", "pekerjaan", "no_hp",
] as const;

export type IsianWarga = Record<(typeof KOLOM_WARGA)[number], string>;

export type DataWarga = Omit<warga, "id_warga" | "status_warga" | "dibuat_pada">;

interface OpsiPeriksa {
  /** Warga yang sedang diubah atau diajukan ulang. */
  sendiri?: warga;
  /** NIK boleh kosong: warga lahir yang NIK-nya belum terbit. */
  nikBoleh: boolean;
  /** Mutasi lahir: tanggal lahir mengikuti tanggal peristiwa, dan galatnya tampil di sana. */
  tanpaTanggal?: boolean;
  hariIni: string;
}

const skemaWarga = ({ nikBoleh, tanpaTanggal, hariIni }: OpsiPeriksa) =>
  z.object({
    nama_lengkap: z
      .string()
      .min(1, "Nama lengkap wajib diisi.")
      .regex(POLA_NAMA, "Nama hanya boleh berisi huruf, spasi, titik, koma, apostrof, atau tanda hubung."),
    nik: z
      .string()
      .refine((v) => nikBoleh || v !== "", "NIK wajib diisi.")
      .refine((v) => v === "" || /^\d{16}$/.test(v), "NIK harus 16 digit angka."),
    jenis_kelamin: z.enum(JENIS_KELAMIN, "Pilih jenis kelamin."),
    tempat_lahir: z
      .string()
      .min(1, "Tempat lahir wajib diisi.")
      .max(PANJANG_MAKS.tempat_lahir, maksimal(PANJANG_MAKS.tempat_lahir)),
    tanggal_lahir: z
      .string()
      .refine((v) => tanpaTanggal || tanggalSah(v), "Tanggal lahir wajib diisi.")
      .refine((v) => tanpaTanggal || v <= hariIni, "Tanggal lahir tidak boleh di masa depan."),
    status_perkawinan: z.enum(STATUS_PERKAWINAN, "Pilih status perkawinan."),
    hubungan_keluarga: z.enum(HUBUNGAN_KELUARGA, "Pilih hubungan keluarga."),
    pekerjaan: z.string().max(PANJANG_MAKS.pekerjaan, maksimal(PANJANG_MAKS.pekerjaan)),
    no_hp: z.string().refine((v) => v === "" || POLA_HP.test(v), PESAN_HP),
  });

async function periksaKeBasisData(tx: Tx, isian: IsianWarga, { sendiri }: OpsiPeriksa): Promise<Galat> {
  const galat: Galat = {};
  const kembar = isian.nik ? await tx.warga.findUnique({ where: { nik: isian.nik } }) : null;
  if (kembar && kembar.id_warga !== sendiri?.id_warga) galat.nik = "NIK sudah terdaftar pada data warga lain.";

  const id_kk = idDari(isian.id_kk);
  const kk = id_kk
    ? await tx.kartu_keluarga.findUnique({ where: { id_kk }, include: { warga: { orderBy: { id_warga: "asc" } } } })
    : null;
  if (!kk || (kk.status_kk !== "Aktif" && kk.id_kk !== sendiri?.id_kk)) {
    galat.id_kk = "Pilih kartu keluarga.";
  } else if (isian.hubungan_keluarga === "Kepala Keluarga") {
    const kepalaKini = kepala(kk.warga);
    if (kepalaKini && kepalaKini.id_warga !== sendiri?.id_warga) {
      galat.hubungan_keluarga = `KK ini sudah memiliki kepala keluarga (${kepalaKini.nama_lengkap}).`;
    }
  }
  return galat;
}

/** Aturan cekWarga() di prototipe lama, ditambah batas panjang kolom. */
export async function periksaWarga(tx: Tx, isian: IsianWarga, opsi: OpsiPeriksa): Promise<Periksa<DataWarga>> {
  const hasil = skemaWarga(opsi).safeParse(isian);
  const galat = {
    ...(await periksaKeBasisData(tx, isian, opsi)),
    ...(hasil.success ? {} : galatDari(hasil.error)),
  };
  if (!hasil.success || Object.keys(galat).length || (opsi.tanpaTanggal && !tanggalSah(isian.tanggal_lahir))) {
    return { galat };
  }
  return {
    data: {
      ...hasil.data,
      id_kk: Number(isian.id_kk),
      nik: hasil.data.nik || null,
      tanggal_lahir: tglKeDb(hasil.data.tanggal_lahir),
      pekerjaan: hasil.data.pekerjaan || null,
      no_hp: hasil.data.no_hp || null,
    },
  };
}

/** Kebalikan periksaWarga(): data warga menjadi isian awal formulir. */
export function isianDari(w: warga): IsianWarga {
  return {
    nama_lengkap: w.nama_lengkap,
    nik: w.nik ?? "",
    id_kk: String(w.id_kk),
    jenis_kelamin: w.jenis_kelamin,
    tempat_lahir: w.tempat_lahir,
    tanggal_lahir: tglDariDb(w.tanggal_lahir),
    status_perkawinan: w.status_perkawinan,
    hubungan_keluarga: w.hubungan_keluarga,
    pekerjaan: w.pekerjaan ?? "",
    no_hp: w.no_hp ?? "",
  };
}
