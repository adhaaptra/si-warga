import { createRequire } from "node:module";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { daftarBulan, rekap, usia, type DataRekap } from "@/lib/rekap";
import { dariWib, jam, tglWib } from "@/lib/waktu";

const data: DataRekap = createRequire(import.meta.url)("../../referensi/seed-lama.js").buat();
const KOMPOSISI = { l: 261, p: 251, u0: 137, u18: 318, u60: 57, kk: 148 };

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(dariWib("2026-12-28T09:12"));
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

test("rekap Oktober 2026 sesuai angka laporan", () => {
  expect(rekap(data, 2026, 10, tglWib(jam()))).toEqual({
    awal: 510, lahir: 1, datang: 3, meninggal: 1, pindah: 1, akhir: 512, ...KOMPOSISI,
  });
});

test.each([11, 12])("rekap bulan %i tahun 2026 tanpa mutasi", (bulan) => {
  expect(rekap(data, 2026, bulan, tglWib(jam()))).toEqual({
    awal: 512, lahir: 0, datang: 0, meninggal: 0, pindah: 0, akhir: 512, ...KOMPOSISI,
  });
});

test("mutasi setelah akhir bulan dikoreksi dari jumlah warga", () => {
  const agus = data.warga.find((w) => w.status_warga === "Aktif")!;
  const setelahPindah: DataRekap = {
    warga: data.warga.map((w) => (w === agus ? { ...w, status_warga: "Pindah" } : w)),
    mutasi: [
      ...data.mutasi,
      { id_warga: agus.id_warga, jenis_mutasi: "Pindah", tanggal_peristiwa: "2026-12-26", status_verifikasi: "Disetujui" },
    ],
  };
  expect(rekap(setelahPindah, 2026, 10, "2026-12-28")).toMatchObject({ awal: 510, akhir: 512 });
  expect(rekap(setelahPindah, 2026, 12, "2026-12-28")).toMatchObject({ awal: 512, pindah: 1, akhir: 511 });
});

test("warga yang masuk lalu keluar setelah bulan laporan tidak ikut terhitung", () => {
  const bayi = { id_warga: 517, id_kk: 1, jenis_kelamin: "L", tanggal_lahir: "2026-11-10", status_warga: "Meninggal" };
  const lahirLaluWafat: DataRekap = {
    warga: [...data.warga, bayi],
    mutasi: [
      ...data.mutasi,
      { id_warga: 517, jenis_mutasi: "Lahir", tanggal_peristiwa: "2026-11-10", status_verifikasi: "Disetujui" },
      { id_warga: 517, jenis_mutasi: "Meninggal", tanggal_peristiwa: "2026-12-05", status_verifikasi: "Disetujui" },
    ],
  };
  expect(rekap(lahirLaluWafat, 2026, 10, "2026-12-28")).toMatchObject({ awal: 510, akhir: 512 });
  expect(rekap(lahirLaluWafat, 2026, 11, "2026-12-28")).toMatchObject({ awal: 512, lahir: 1, akhir: 513 });
  expect(rekap(lahirLaluWafat, 2026, 12, "2026-12-28")).toMatchObject({ awal: 513, meninggal: 1, akhir: 512 });
});

test("pilihan bulan mulai Oktober 2026 sampai bulan berjalan", () => {
  expect(daftarBulan(tglWib(jam()))).toEqual([{ y: 2026, m: 10 }, { y: 2026, m: 11 }, { y: 2026, m: 12 }]);
  expect(daftarBulan("2027-01-02")).toHaveLength(4);
  expect(daftarBulan("2026-08-01")).toEqual([{ y: 2026, m: 10 }]);
});

test("usia bertambah tepat pada hari ulang tahun", () => {
  expect(usia("2009-12-28", "2026-12-27")).toBe(16);
  expect(usia("2009-12-28", "2026-12-28")).toBe(17);
});

test("tanggal WIB berganti pukul 17.00 UTC", () => {
  expect(tglWib(new Date("2026-12-28T16:59:59Z"))).toBe("2026-12-28");
  expect(tglWib(new Date("2026-12-28T17:00:00Z"))).toBe("2026-12-29");
});

test("geseran jam diabaikan di luar mode uji", () => {
  const nyata = Date.now();
  vi.stubEnv("SIWARGA_MODE_UJI", "0");
  expect(jam("60000").getTime()).toBe(nyata);
  vi.stubEnv("SIWARGA_MODE_UJI", "1");
  expect(jam("60000").getTime()).toBe(nyata + 60000);
  expect(jam("bukan angka").getTime()).toBe(nyata);
});
