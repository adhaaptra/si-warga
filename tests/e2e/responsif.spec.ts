import type { Page } from "@playwright/test";
import { buka, expect, foto, keluar, masuk, masukKe, test, uji } from "./alat";

const HALAMAN = {
  sek: ["dasbor", "kk", "warga", "mutasi", "pengajuan", "laporan"],
  ketua: ["dasbor", "warga", "verifikasi", "laporan", "akun", "log"],
  dimas: ["kk-saya", "ajukan", "status-pengajuan"],
} as const;

const tanpaGulir = (page: Page): Promise<boolean> =>
  page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);

uji(
  "TC-35", "NFR-07", "Responsif",
  "Membuka halaman utama setiap peran pada lebar 360, 768, 1024, dan 1366 px di Chromium",
  "Tidak ada gulir horizontal pada semua lebar",
  async ({ page }) => {
    let total = 0;
    const gagal: string[] = [];
    for (const akun of Object.keys(HALAMAN) as (keyof typeof HALAMAN)[]) {
      await buka(page);
      await masuk(page, akun);
      await page.waitForSelector("h1");
      for (const halaman of HALAMAN[akun]) {
        await page.goto(`/${halaman}`);
        for (const lebar of [360, 768, 1024, 1366]) {
          await page.setViewportSize({ width: lebar, height: 800 });
          total++;
          if (!(await tanpaGulir(page))) gagal.push(`${lebar}px ${halaman}`);
          if (lebar === 360 && ["dasbor", "kk-saya"].includes(halaman)) await foto(page, `TC-35-${akun}-${halaman}-360px`);
        }
      }
      await keluar(page);
    }
    return {
      aktual: `${total - gagal.length} dari ${total} kombinasi halaman dan lebar tanpa gulir horizontal${gagal.length ? `; gagal: ${gagal.join(", ")}` : ""}`,
      lulus: total === 60 && gagal.length === 0,
    };
  },
);

test("formulir dan rincian juga tanpa gulir horizontal, termasuk di titik pergantian tata letak", async ({ page, aturJam }) => {
  await aturJam(0);
  await masukKe(page, "sek", "/dasbor");
  const gagal: string[] = [];
  for (const jalur of ["/dasbor", "/warga", "/kk/baru", "/kk/1", "/warga/baru", "/warga/1", "/mutasi/riwayat", "/mutasi?jenis=Pindah"]) {
    await page.goto(jalur);
    for (const lebar of [360, 819, 820, 899, 900, 1108, 1327, 1328]) {
      await page.setViewportSize({ width: lebar, height: 800 });
      if (!(await tanpaGulir(page))) gagal.push(`${lebar}px ${jalur}`);
    }
  }
  expect(gagal).toEqual([]);
});

test("menu yang sedang aktif terlihat di bilah atas ponsel", async ({ page, aturJam }) => {
  await aturJam(0);
  await page.setViewportSize({ width: 360, height: 740 });
  await masukKe(page, "sek", "/laporan");
  await expect(page.locator("header nav a[aria-current=page]")).toBeInViewport({ ratio: 1 });
});
