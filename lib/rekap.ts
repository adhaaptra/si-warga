import { MULAI_LAPORAN } from "@/lib/konstanta";

// Semua tanggal di berkas ini berupa teks YYYY-MM-DD sehingga bisa dibandingkan langsung.

export interface DataRekap {
  warga: { id_warga: number; id_kk: number; jenis_kelamin: string; tanggal_lahir: string; status_warga: string }[];
  /** Urut id_mutasi. */
  mutasi: { id_warga: number; jenis_mutasi: string; tanggal_peristiwa: string; status_verifikasi: string }[];
}

export interface Rekap {
  awal: number;
  lahir: number;
  datang: number;
  meninggal: number;
  pindah: number;
  akhir: number;
  l: number;
  p: number;
  u0: number;
  u18: number;
  u60: number;
  kk: number;
}

const pad = (n: number) => String(n).padStart(2, "0");

export function akhirBulan(y: number, m: number): string {
  return `${y}-${pad(m)}-${pad(new Date(Date.UTC(y, m, 0)).getUTCDate())}`;
}

export function usia(lahir: string, acuan: string): number {
  const belumUlangTahun = acuan.slice(5) < lahir.slice(5);
  return Number(acuan.slice(0, 4)) - Number(lahir.slice(0, 4)) - (belumUlangTahun ? 1 : 0);
}

/** Rekap laporan bulanan, mengikuti rekap() di referensi/app-lama.js kecuali urutan koreksinya. */
export function rekap(data: DataRekap, y: number, m: number, hariIni: string): Rekap {
  const awalBulan = `${y}-${pad(m)}-01`;
  const akhir = akhirBulan(y, m);
  const disetujui = data.mutasi.filter((x) => x.status_verifikasi === "Disetujui");
  const dalamBulan = disetujui.filter((x) => x.tanggal_peristiwa >= awalBulan && x.tanggal_peristiwa <= akhir);
  const hitung = (jenis: string) => dalamBulan.filter((x) => x.jenis_mutasi === jenis).length;

  // Warga akhir bulan = warga Aktif sekarang, dikoreksi mutasi yang terjadi sesudahnya.
  const idAktif = new Set(data.warga.filter((w) => w.status_warga === "Aktif").map((w) => w.id_warga));
  // Mundur dari yang terbaru, supaya warga yang masuk lalu keluar setelah bulan ini tidak ikut terhitung.
  const sesudah = disetujui
    .filter((x) => x.tanggal_peristiwa > akhir)
    .toReversed()
    .toSorted((a, b) => b.tanggal_peristiwa.localeCompare(a.tanggal_peristiwa));
  for (const x of sesudah) {
    if (x.jenis_mutasi === "Lahir" || x.jenis_mutasi === "Datang") idAktif.delete(x.id_warga);
    else idAktif.add(x.id_warga);
  }
  const aktif = data.warga.filter((w) => idAktif.has(w.id_warga));

  const acuan = akhir < hariIni ? akhir : hariIni;
  const daftarUsia = aktif.map((w) => usia(w.tanggal_lahir, acuan));
  const lahir = hitung("Lahir");
  const datang = hitung("Datang");
  const meninggal = hitung("Meninggal");
  const pindah = hitung("Pindah");

  return {
    awal: aktif.length - lahir - datang + meninggal + pindah,
    lahir,
    datang,
    meninggal,
    pindah,
    akhir: aktif.length,
    l: aktif.filter((w) => w.jenis_kelamin === "L").length,
    p: aktif.filter((w) => w.jenis_kelamin === "P").length,
    u0: daftarUsia.filter((u) => u < 18).length,
    u18: daftarUsia.filter((u) => u >= 18 && u < 60).length,
    u60: daftarUsia.filter((u) => u >= 60).length,
    kk: new Set(aktif.map((w) => w.id_kk)).size,
  };
}

/** Bulan yang punya laporan: Oktober 2026 sampai bulan berjalan. */
export function daftarBulan(hariIni: string): { y: number; m: number }[] {
  const nomorBulan = (y: number, m: number) => y * 12 + m - 1;
  const mulai = nomorBulan(MULAI_LAPORAN.y, MULAI_LAPORAN.m);
  const kini = nomorBulan(Number(hariIni.slice(0, 4)), Number(hariIni.slice(5, 7)));
  return Array.from({ length: Math.max(1, kini - mulai + 1) }, (_, i) => ({
    y: Math.floor((mulai + i) / 12),
    m: ((mulai + i) % 12) + 1,
  }));
}
