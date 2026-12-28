import { readFileSync, statSync } from "node:fs";
import type { Page } from "@playwright/test";
import { barisTabel, expect, masukKe, pesan, test, uji } from "./alat";

const angkaLaporan = async (page: Page): Promise<string[]> =>
  [...(await barisTabel(page, "#t-mutasi")), ...(await barisTabel(page, "#t-komposisi"))].map((r) => r[1]);
const bilangan = (teks: string) => Number(teks.replace(/[+−-]/g, ""));

uji(
  "TC-18", "FR-08", "Normal",
  "Membuka laporan Oktober 2026 dan membandingkannya dengan perhitungan manual dari data uji",
  "Angka laporan sama dengan perhitungan manual; mutasi Diajukan (Bayi Kirana) tidak dihitung",
  async ({ page, db }) => {
    await masukKe(page, "ketua", "/laporan?bulan=2026-10");
    const app = await angkaLaporan(page);
    // Perhitungan manual langsung dari tabel data, terpisah dari fungsi rekap aplikasi.
    const [aktif, mutasi] = await Promise.all([
      db.warga.findMany({ where: { status_warga: "Aktif" } }),
      db.mutasi.findMany({ where: { status_verifikasi: "Disetujui" } }),
    ]);
    const oktober = mutasi.filter((m) => m.tanggal_peristiwa.toISOString().startsWith("2026-10"));
    const hit = (jenis: string) => oktober.filter((m) => m.jenis_mutasi === jenis).length;
    const usia = (lahir: Date) => {
      const [y, m] = lahir.toISOString().split("-").map(Number);
      return 2026 - y - (m > 10 ? 1 : 0); // acuan 31 Oktober 2026
    };
    const daftarUsia = aktif.map((w) => usia(w.tanggal_lahir));
    const manual = [
      aktif.length - hit("Lahir") - hit("Datang") + hit("Meninggal") + hit("Pindah"),
      hit("Lahir"), hit("Datang"), hit("Meninggal"), hit("Pindah"), aktif.length,
      aktif.filter((w) => w.jenis_kelamin === "L").length, aktif.filter((w) => w.jenis_kelamin === "P").length,
      daftarUsia.filter((u) => u < 18).length, daftarUsia.filter((u) => u >= 18 && u < 60).length,
      daftarUsia.filter((u) => u >= 60).length, new Set(aktif.map((w) => w.id_kk)).size,
    ];
    const sama = manual.length === app.length && manual.every((n, i) => bilangan(app[i]) === n);
    const [awal, lahir, datang, meninggal, pindah, akhir, l, p, u0, u18, u60, kk] = app;
    return {
      aktual: `Laporan: awal ${awal}, lahir ${lahir}, datang ${datang}, meninggal ${meninggal}, pindah ${pindah}, akhir ${akhir}, L ${l}, P ${p}, usia ${u0}/${u18}/${u60}, KK ${kk}. Perhitungan manual ${sama ? "sama untuk 12 angka" : `BERBEDA: ${manual.join(", ")}`}`,
      lulus: sama && lahir === "+1" && meninggal === "−1",
    };
  },
);

uji(
  "TC-19", "FR-08", "Normal",
  "Mengunduh laporan Oktober 2026 dalam format PDF",
  "Berkas PDF terunduh, angkanya sama dengan layar, dan tidak memuat NIK atau nomor KK",
  async ({ page }) => {
    await masukKe(page, "sek", "/laporan?bulan=2026-10");
    const layar = (await angkaLaporan(page)).map(bilangan);
    const [unduhan] = await Promise.all([page.waitForEvent("download"), page.click("#b-pdf")]);
    const berkas = test.info().outputPath(unduhan.suggestedFilename());
    await unduhan.saveAs(berkas);
    await test.info().attach("TC-19-laporan.pdf", { path: berkas });
    // jsPDF menulis teks tanpa kompresi: "(teks) Tj".
    const teks = [...readFileSync(berkas, "latin1").matchAll(/\((.*?)\) Tj/g)].map((m) => m[1]);
    const setelah = (label: string) => teks[teks.indexOf(label) + 1];
    const LABEL = [
      "Warga awal bulan", "Lahir", "Datang", "Meninggal", "Pindah", "Warga akhir bulan", "Laki-laki", "Perempuan",
      "Usia 0-17 tahun", "Usia 18-59 tahun", "Usia 60 tahun ke atas", "Jumlah KK",
    ];
    const sama = LABEL.every((l, i) => bilangan(setelah(l)) === layar[i]);
    const adaNomor = teks.some((t) => /\d{16}|9900/.test(t));
    const p = await pesan(page);
    return {
      aktual: `Berkas ${unduhan.suggestedFilename()} (${statSync(berkas).size} byte); warga akhir bulan ${setelah("Warga akhir bulan")}; ${sama ? "12 angka sama dengan layar" : "angka BERBEDA dari layar"}; ${adaNomor ? "memuat angka 16 digit" : "tidak ada angka 16 digit maupun awalan 9900"}`,
      lulus:
        unduhan.suggestedFilename() === "laporan-rt07-2026-10.pdf" && setelah("Warga akhir bulan") === "512" && sama &&
        !adaNomor && teks.includes("Laporan Kependudukan Bulanan") &&
        p === "Laporan Oktober 2026 diunduh sebagai laporan-rt07-2026-10.pdf.",
    };
  },
);

uji(
  "TC-20", "FR-08", "Alternatif",
  "Membuka laporan November 2026 yang tidak memiliki mutasi disetujui, lalu memeriksa pilihan bulan",
  "Laporan tetap tampil dengan mutasi bernilai nol; bulan setelah bulan berjalan tidak tersedia",
  async ({ page }) => {
    await masukKe(page, "sek", "/laporan?bulan=2026-11");
    const baris = await barisTabel(page, "#t-mutasi");
    const bulan = await page.locator("nav[aria-label=Bulan] a").allInnerTexts();
    const januari = (await page.request.get("/laporan/2027-01/pdf")).status();
    return {
      aktual: `November: ${baris.map((r) => r.join(" ")).join(", ")}; pilihan bulan: ${bulan.join(", ")}`,
      lulus:
        baris.slice(1, 5).every((r) => r[1] === "0") && baris[0][1] === baris[5][1] &&
        bulan.join() === "Oktober 2026,November 2026,Desember 2026" && januari === 404,
    };
  },
);

test("PDF hanya untuk pengurus", async ({ page, aturJam }) => {
  await aturJam(0);
  await masukKe(page, "dimas", "/kk-saya");
  expect((await page.request.get("/laporan/2026-10/pdf")).status()).toBe(403);
});

test("dasbor Ketua RT: angka, perlu tindakan, dan peta", async ({ page, aturJam }) => {
  await aturJam(0);
  await masukKe(page, "ketua", "/dasbor");
  const utama = page.locator("main");
  for (const t of [
    "Kondisi data warga per Senin, 28 Desember 2026", "261 laki-laki · 251 perempuan", "150 tercatat, 2 tanpa warga aktif",
    "Mutasi lahir dan datang", "150 rumah di enam blok.", "Mutasi Oktober 2026", "2 mutasi", "Blok B No. 3 · lahir 30 Okt 2026",
  ]) await expect(utama).toContainText(t);
  expect(await page.locator("[data-kartu]").evaluateAll((k) => k.map((x) => x.getAttribute("data-kartu")))).toEqual(["512", "148", "2", "1"]);
  await expect(page.locator("[data-keadaan]")).toHaveCount(150);
  const keadaan = (rumah: string) => page.getByRole("button", { name: rumah, exact: true }).getAttribute("data-keadaan");
  expect([await keadaan("Blok A No. 9"), await keadaan("Blok C No. 12"), await keadaan("Blok F No. 21"), await keadaan("Blok A No. 5")])
    .toEqual(["nonaktif", "pengajuan", "menunggu", "biasa"]);

  // Rumah dari item pertama "Perlu tindakan" terpilih sejak awal; petak bisa dipakai dengan papan ketik.
  const kartu = page.locator("#rumah-terpilih");
  await expect(kartu).toContainText("Blok B No. 3");
  await expect(kartu).toContainText("Bayi Kirana (lahir)");
  await page.getByRole("button", { name: "Blok C No. 12", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(kartu).toContainText("Maya Lestari");
  await kartu.getByText("Buka KK").click();
  await expect(utama).toContainText("9900000000001003");
});

test("dasbor Sekretaris RT dan petak dari data baru", async ({ page, db, aturJam }) => {
  await aturJam(0);
  const kk = (id_kk: number, alamat: string, nomor_rumah: string) => ({
    id_kk, no_kk: `990000000000${1000 + id_kk}`, alamat, nomor_rumah, status_kk: "Aktif", dibuat_pada: new Date(),
  });
  await db.kartu_keluarga.createMany({
    data: [kk(151, "Blok F", "40"), kk(152, "Blok F", "40"), kk(153, "Blok A", "12A"), kk(154, "Jl. Melati", "3")],
  });
  await masukKe(page, "sek", "/dasbor");
  await expect(page.locator("main")).toContainText("Pengajuan perbaikan · Maya Lestari");
  await expect(page.locator("main")).toContainText(/Pekerjaan · sisa 5[12] jam \d+ menit/);
  await expect(page.locator("main")).toContainText("1 KK beralamat di luar Blok A–F tidak tampil di peta.");
  await expect(page.locator("#rumah-terpilih")).toContainText("Proses pengajuan");
  const blokA = await page.locator("[data-keadaan][aria-label^='Blok A']").evaluateAll((p) => p.map((x) => x.getAttribute("aria-label")));
  expect(blokA.slice(11, 14)).toEqual(["Blok A No. 12", "Blok A No. 12A", "Blok A No. 13"]);
  await page.getByRole("button", { name: "Blok F No. 40", exact: true }).click();
  await expect(page.locator("#rumah-terpilih")).toContainText("9900********1151");
  await expect(page.locator("#rumah-terpilih")).toContainText("9900********1152");
  await expect(page.locator("#rumah-terpilih").getByText("Buka KK")).toHaveCount(2);
});
