import type { z } from "zod";
import type { HasilAksi } from "@/lib/konstanta";

/** Pesan galat per kolom. */
export type Galat = Record<string, string>;

/** Hasil pemeriksaan isian: galat, atau data yang siap disimpan. */
export type Periksa<T> = { galat: Galat; data?: undefined } | { galat?: undefined; data: T };

/** Mengambil isian formulir sebagai teks yang sudah dipangkas; yang tidak ada atau berupa berkas menjadi "". */
export function bacaForm<K extends string>(form: FormData, kolom: readonly K[]): Record<K, string> {
  const isi = (k: K) => {
    const nilai = form.get(k);
    return typeof nilai === "string" ? nilai.trim() : "";
  };
  return Object.fromEntries(kolom.map((k) => [k, isi(k)])) as Record<K, string>;
}

/** Pesan pertama untuk setiap kolom. */
export function galatDari(galat: z.ZodError): Galat {
  return Object.fromEntries(galat.issues.toReversed().map((i) => [String(i.path[0]), i.message]));
}

export const ditolak = (galat: Galat): HasilAksi => ({ pesan: "Periksa kembali kolom yang ditandai.", galat });

export const maksimal = (n: number): string => `Maksimal ${n} karakter.`;

export const POLA_NAMA = /^[A-Za-z .,'-]{2,100}$/;
export const POLA_HP = /^08\d{8,11}$/;
export const PESAN_HP = "Nomor HP diawali 08 dan berisi 10 sampai 13 digit.";

/** Tanggal YYYY-MM-DD yang benar-benar ada di kalender. */
export function tanggalSah(teks: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(teks)) return false;
  const tanggal = new Date(`${teks}T00:00:00Z`);
  return !Number.isNaN(tanggal.getTime()) && tanggal.toISOString().startsWith(teks);
}

/** ID dari URL atau formulir; null bila bukan bilangan bulat positif yang wajar. */
export function idDari(teks: unknown): number | null {
  return typeof teks === "string" && /^[1-9]\d{0,8}$/.test(teks) ? Number(teks) : null;
}
