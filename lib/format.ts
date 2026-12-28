import { BULAN } from "@/lib/konstanta";

// Fungsi murni untuk tanggal dan angka; aman dipakai di server maupun peramban.
// Tanggal berupa teks YYYY-MM-DD, waktu berupa Date.

// WIB selalu UTC+7, tanpa waktu musim panas.
const SELISIH_WIB_MS = 7 * 3600 * 1000;
const HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"] as const;

const isoWib = (waktu: Date) => new Date(waktu.getTime() + SELISIH_WIB_MS).toISOString();

/** Tanggal WIB dari sebuah waktu, format YYYY-MM-DD. */
export const tglWib = (waktu: Date): string => isoWib(waktu).slice(0, 10);

/** Jam WIB dari sebuah waktu, format HH:mm. */
export const jamWib = (waktu: Date): string => isoWib(waktu).slice(11, 16);

/** Jam WIB "2026-10-31T19:10" menjadi waktu UTC. */
export const dariWib = (teks: string): Date => new Date(`${teks}+07:00`);

/** Kolom DATE disimpan sebagai tengah malam UTC. */
export const tglKeDb = (tanggal: string): Date => new Date(`${tanggal}T00:00:00Z`);
export const tglDariDb = (tanggal: Date): string => tanggal.toISOString().slice(0, 10);

function susun(tanggal: string, bulanSingkat: boolean): string {
  const [y, m, d] = tanggal.split("-").map(Number);
  const bulan = BULAN[m - 1];
  return `${d} ${bulanSingkat ? bulan.slice(0, 3) : bulan} ${y}`;
}

/** "27 Des 2026", untuk tabel dan daftar. */
export const tglPendek = (tanggal: string): string => susun(tanggal, true);
/** "27 Desember 2026", untuk lembar dan kalimat. */
export const tglPanjang = (tanggal: string): string => susun(tanggal, false);
/** "Senin, 28 Desember 2026" */
export const hariTanggal = (tanggal: string): string =>
  `${HARI[tglKeDb(tanggal).getUTCDay()]}, ${tglPanjang(tanggal)}`;

/** "27 Des 2026, 17.15" */
export const waktuPendek = (waktu: Date): string =>
  `${tglPendek(tglWib(waktu))}, ${jamWib(waktu).replace(":", ".")}`;
/** "31 Oktober 2026 pukul 19.10" */
export const waktuPanjang = (waktu: Date): string =>
  `${tglPanjang(tglWib(waktu))} pukul ${jamWib(waktu).replace(":", ".")}`;

/** "Oktober 2026" */
export const namaBulan = (y: number, m: number): string => `${BULAN[m - 1]} ${y}`;
/** "2026-10" */
export const periode = (y: number, m: number): string => `${y}-${String(m).padStart(2, "0")}`;

export const angka = (n: number): string => n.toLocaleString("id-ID");

/** Nilai kolom perbaikan untuk ditampilkan. */
export const nilaiTampil = (kolom: string, nilai: string): string =>
  kolom === "tanggal_lahir" && nilai ? tglPanjang(nilai) : nilai;

/** "Sisa 52 jam 0 menit" atau "Lewat tenggat" */
export function sisaWaktu(tenggat: Date, waktu: Date): string {
  const menit = Math.floor((tenggat.getTime() - waktu.getTime()) / 60_000);
  return menit < 0 ? "Lewat tenggat" : `Sisa ${Math.floor(menit / 60)} jam ${menit % 60} menit`;
}
