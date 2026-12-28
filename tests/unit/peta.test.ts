import { expect, test } from "vitest";
import { keadaanRumah, kunciRumah, susunPeta, type KKPeta } from "@/lib/peta";

const kk = (id: number, alamat: string, nomor_rumah: string, lain: Partial<KKPeta> = {}) => ({
  id, alamat, nomor_rumah, nomor: "9900********1001", aktif: 1, nonaktif: false, menunggu: [], pengajuan: [], ...lain,
});

test("petak diurutkan menurut nomor rumah secara numerik", () => {
  const { rumah } = susunPeta([kk(1, "Blok B", "10"), kk(2, "Blok A", "12A"), kk(3, "Blok A", "13"), kk(4, "Blok A", "2"), kk(5, "Blok A", "12")]);
  expect(rumah.map((r) => r.alamat)).toEqual([
    "Blok A No. 2", "Blok A No. 12", "Blok A No. 12A", "Blok A No. 13", "Blok B No. 10",
  ]);
});

test("beberapa KK di satu rumah menjadi satu petak, alamat di luar blok dihitung terpisah", () => {
  const { rumah, luar } = susunPeta([kk(1, "Blok F", "40"), kk(2, "blok f", "40"), kk(3, "Jl. Melati", "3")]);
  expect(rumah).toHaveLength(1);
  expect(rumah[0].kk.map((k) => k.id)).toEqual([1, 2]);
  expect(luar).toBe(1);
  expect(kunciRumah({ alamat: "blok f", nomor_rumah: " 40 " })).toBe("Blok F No. 40");
  expect(kunciRumah({ alamat: "Jl. Melati", nomor_rumah: "3" })).toBeNull();
});

test("keadaan petak mengikuti prioritas", () => {
  const menunggu = [{ id: 7, teks: "Bayi Kirana (lahir)" }];
  const pengajuan = [{ id: 1, teks: "Pekerjaan (Maya Lestari)" }];
  const satu = (lain: Partial<KKPeta>) => keadaanRumah(susunPeta([kk(1, "Blok A", "1", lain)]).rumah[0]);
  expect(satu({ menunggu, pengajuan, nonaktif: true })).toBe("menunggu");
  expect(satu({ pengajuan, nonaktif: true })).toBe("pengajuan");
  expect(satu({ nonaktif: true })).toBe("nonaktif");
  expect(satu({})).toBe("biasa");
  // Satu KK nonaktif di rumah yang masih punya KK aktif tidak membuat petaknya nonaktif.
  expect(keadaanRumah(susunPeta([kk(1, "Blok A", "1", { nonaktif: true }), kk(2, "Blok A", "1")]).rumah[0])).toBe("biasa");
});
