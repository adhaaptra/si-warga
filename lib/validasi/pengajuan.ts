import { z } from "zod";
import { tglDariDb } from "@/lib/format";
import { KOLOM_PERBAIKAN, PANJANG_MAKS, STATUS_PERKAWINAN, type KolomPerbaikan } from "@/lib/konstanta";
import type { warga } from "@/lib/prisma/client";
import { galatDari, maksimal, PESAN_HP, POLA_HP, POLA_NAMA, tanggalSah, type Galat } from "@/lib/validasi/umum";

export const KOLOM_AJUKAN = ["anggota", "kolom", "nilai", "alasan"] as const;

const WAJIB = "Nilai yang benar wajib diisi.";

const skemaPengajuan = z.object({
  kolom: z.enum(Object.keys(KOLOM_PERBAIKAN) as [KolomPerbaikan, ...KolomPerbaikan[]], "Pilih kolom yang salah."),
  nilai: z.string().min(1, WAJIB),
  alasan: z.string().min(1, "Alasan wajib diisi."),
});

export type NilaiPerbaikan = Record<KolomPerbaikan, string>;

/** Nilai keenam kolom sebagai teks; kolom kosong menjadi "". */
export function nilaiPerbaikan(w: warga): NilaiPerbaikan {
  return {
    nama_lengkap: w.nama_lengkap,
    tempat_lahir: w.tempat_lahir,
    tanggal_lahir: tglDariDb(w.tanggal_lahir),
    status_perkawinan: w.status_perkawinan,
    pekerjaan: w.pekerjaan ?? "",
    no_hp: w.no_hp ?? "",
  };
}

function galatNilai(kolom: KolomPerbaikan, nilai: string, hariIni: string): string | undefined {
  switch (kolom) {
    case "tanggal_lahir":
      if (!tanggalSah(nilai)) return WAJIB;
      return nilai > hariIni ? "Tanggal lahir tidak boleh di masa depan." : undefined;
    case "no_hp":
      return POLA_HP.test(nilai) ? undefined : PESAN_HP;
    case "nama_lengkap":
      return POLA_NAMA.test(nilai) ? undefined : "Nama hanya boleh berisi huruf dan tanda baca nama.";
    case "status_perkawinan":
      return STATUS_PERKAWINAN.some((s) => s === nilai) ? undefined : "Pilih status perkawinan.";
    default:
      return nilai.length > PANJANG_MAKS[kolom] ? maksimal(PANJANG_MAKS[kolom]) : undefined;
  }
}

/** Aturan form-ajukan di prototipe lama. kini null berarti anggota belum dipilih. */
export function periksaPengajuan(
  isian: Record<(typeof KOLOM_AJUKAN)[number], string>,
  kini: NilaiPerbaikan | null,
  hariIni: string,
): Galat {
  const hasil = skemaPengajuan.safeParse(isian);
  const galat: Galat = {
    ...(kini ? {} : { anggota: "Pilih anggota." }),
    ...(hasil.success ? {} : galatDari(hasil.error)),
  };
  if (galat.nilai || galat.kolom) return galat;
  const kolom = isian.kolom as KolomPerbaikan;
  const pesan =
    galatNilai(kolom, isian.nilai, hariIni) ??
    (kini?.[kolom] === isian.nilai ? "Nilai usulan sama dengan data saat ini." : undefined);
  return pesan ? { ...galat, nilai: pesan } : galat;
}
