import { z } from "zod";
import type { Tx } from "@/lib/db";
import { tglDariDb } from "@/lib/format";
import { PERAN, type Peran } from "@/lib/konstanta";
import { usia } from "@/lib/rekap";
import { galatDari, idDari, type Galat, type Periksa } from "@/lib/validasi/umum";

export const USIA_MIN_AKUN = 17;

const PESAN_SANDI = "Minimal 8 karakter dan memuat huruf serta angka.";

export const skemaSandi = z
  .string()
  .refine((s) => s.length >= 8 && /[A-Za-z]/.test(s) && /\d/.test(s), PESAN_SANDI);

const skemaAkun = z.object({
  username: z.string().regex(/^[a-z0-9.]{4,40}$/, "Gunakan 4 sampai 40 huruf kecil, angka, atau titik."),
  peran: z.enum(PERAN, "Pilih peran."),
  sandi: skemaSandi,
});

export interface IsianAkun {
  id_warga: string;
  username: string;
  peran: string;
  sandi: string;
}

interface DataAkun {
  id_warga: number;
  username: string;
  peran: Peran;
}

/** Warga yang boleh punya akun: Aktif, berusia minimal 17 tahun, dan belum punya akun. */
export async function calonAkun(tx: Tx, hariIni: string) {
  const warga = await tx.warga.findMany({
    where: { status_warga: "Aktif", pengguna: null },
    orderBy: { id_warga: "asc" },
    include: { kartu_keluarga: true },
  });
  return warga.filter((w) => usia(tglDariDb(w.tanggal_lahir), hariIni) >= USIA_MIN_AKUN);
}

/** Aturan form-akun di prototipe lama. */
export async function periksaAkun(tx: Tx, isian: IsianAkun, hariIni: string): Promise<Periksa<DataAkun>> {
  const hasil = skemaAkun.safeParse(isian);
  const galat: Galat = hasil.success ? {} : galatDari(hasil.error);

  const id_warga = idDari(isian.id_warga);
  if (id_warga && (await tx.pengguna.findUnique({ where: { id_warga } }))) {
    galat.id_warga = "Warga ini sudah memiliki akun.";
  } else if (!id_warga || !(await calonAkun(tx, hariIni)).some((w) => w.id_warga === id_warga)) {
    galat.id_warga = "Pilih warga.";
  }
  if (!galat.username && (await tx.pengguna.findUnique({ where: { username: isian.username } }))) {
    galat.username = "Nama pengguna sudah dipakai.";
  }
  if (!hasil.success || !id_warga || Object.keys(galat).length) return { galat };
  return { data: { id_warga, username: hasil.data.username, peran: hasil.data.peran } };
}
