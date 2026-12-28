// Uji tambahan dari bagian "Fokus pemeriksaan" di RENCANA.md. Tidak dihitung dalam 35 kasus.
import { buka, expect, masuk, masukKe, pesan, test } from "./alat";

const SESI_HABIS = "Sesi berakhir karena tidak aktif selama 30 menit. Silakan masuk kembali.";

test.beforeEach(async ({ aturJam }) => aturJam(0));

test("prefetch dan pemeriksaan latar belakang tidak memperpanjang sesi", async ({ page, aturJam }) => {
  await buka(page);
  await masuk(page, "ketua");
  await page.waitForSelector("h1");
  await aturJam(29);
  const status = await page.evaluate(async () => {
    const cek = await fetch("/sesi");
    const prefetch = await fetch("/warga?_rsc=uji", { headers: { rsc: "1", "next-router-prefetch": "1" } });
    return [cek.status, prefetch.status];
  });
  expect(status).toEqual([200, 200]);
  await aturJam(31);
  await page.goto("/dasbor");
  expect(await pesan(page)).toBe(SESI_HABIS);
});

test("membuka halaman memperpanjang sesi", async ({ page, aturJam }) => {
  await buka(page);
  await masuk(page, "ketua");
  await page.waitForSelector("h1");
  await aturJam(29);
  await page.goto("/warga");
  await aturJam(58);
  await page.goto("/dasbor");
  await expect(page.locator("h1")).toHaveText("Dasbor");
});

test("keluar menghapus cookie sesi walau proxy sedang memperpanjangnya", async ({ page, context, aturJam }) => {
  await buka(page);
  await masuk(page, "sek");
  await page.waitForSelector("h1");
  await aturJam(10);
  await page.click("[data-act=keluar]:visible");
  await page.waitForSelector("#f-user");
  expect(await pesan(page)).toBe("Anda telah keluar.");
  expect((await context.cookies()).map((c) => c.name)).not.toContain("siwarga_sesi");
  await page.goto("/dasbor");
  await expect(page.locator("#f-user")).toBeVisible();
  expect(await pesan(page)).toBe("Silakan masuk terlebih dahulu.");
});

test("menekan Keluar tidak ikut memperpanjang sesi", async ({ page }) => {
  const perpanjangan: string[] = [];
  page.on("request", (r) => {
    if (r.method() === "POST" && new URL(r.url()).pathname === "/sesi") perpanjangan.push(r.url());
  });
  await page.clock.install();
  await buka(page);
  await masuk(page, "sek");
  await page.waitForSelector("h1");
  await page.clock.fastForward("00:10");
  await page.click("h1");
  await expect.poll(() => perpanjangan.length).toBe(1);
  await page.clock.fastForward("00:10");
  await page.click("[data-act=keluar]:visible");
  await page.waitForSelector("#f-user");
  expect(perpanjangan).toHaveLength(1);
});

test("cookie sesi yang diubah ditolak", async ({ page, context, baseURL }) => {
  await buka(page);
  await masuk(page, "dimas");
  await page.waitForSelector("h1");
  const sesi = (await context.cookies()).find((c) => c.name === "siwarga_sesi");
  expect(sesi).toMatchObject({ httpOnly: true, sameSite: "Lax" });
  const [kepala, , tanda] = sesi!.value.split(".");
  const isiPalsu = Buffer.from(JSON.stringify({ id: 1, aktif: Date.now() })).toString("base64url");
  await context.addCookies([{ name: "siwarga_sesi", value: `${kepala}.${isiPalsu}.${tanda}`, url: baseURL }]);
  await page.goto("/log");
  await expect(page.locator("#f-user")).toBeVisible();
});

test("akun yang dinonaktifkan langsung kehilangan sesinya", async ({ page, db }) => {
  await buka(page);
  await masuk(page, "budi");
  await page.waitForSelector("h1");
  await db.pengguna.update({ where: { username: "budi.santoso" }, data: { status_akun: "Nonaktif" } });
  await page.goto("/kk-saya");
  await expect(page.locator("#f-user")).toBeVisible();
  expect(await pesan(page)).toBe(SESI_HABIS);
  await masuk(page, "budi");
  expect(await pesan(page)).toBe("Akun ini tidak aktif. Hubungi Ketua RT.");
  // Sesi lama tidak boleh hidup lagi setelah akunnya diaktifkan kembali.
  await db.pengguna.update({ where: { username: "budi.santoso" }, data: { status_akun: "Aktif" } });
  await page.goto("/kk-saya");
  await expect(page.locator("#f-user")).toBeVisible();
});

test("mengatur ulang kata sandi langsung memutus sesi yang sedang berjalan", async ({ page, browser, context, baseURL }) => {
  await masukKe(page, "dimas", "/kk-saya");
  await expect(page.locator("h1")).toHaveText("Data KK Saya");

  const konteksKetua = await browser.newContext({ baseURL, storageState: { cookies: [], origins: [] } });
  const geser = (await context.cookies()).filter((c) => c.name === "siwarga_uji_geser");
  await konteksKetua.addCookies(geser);
  const ketua = await konteksKetua.newPage();
  await masukKe(ketua, "ketua", "/akun/3/sandi");
  await ketua.fill("#f-r-pass", "Dimas2027baru");
  await ketua.click("#b-reset");
  await expect(ketua.locator(".pesan")).toHaveText("Kata sandi dimas.pratama diatur ulang.");
  await ketua.goto("/akun"); // sesi Ketua RT sendiri tidak ikut putus
  await expect(ketua.locator("h1")).toHaveText("Akun pengguna");
  await konteksKetua.close();

  await page.goto("/kk-saya");
  await expect(page.locator("#f-user")).toBeVisible();
  await masuk(page, ["dimas.pratama", "Dimas2027baru"]);
  await expect(page.locator("h1")).toHaveText("Data KK Saya");
});

test("tombol data dummy mengembalikan basis data ke kondisi awal", async ({ page, db }) => {
  await db.warga.update({ where: { id_warga: 1 }, data: { nama_lengkap: "Diubah" } });
  await buka(page);
  await page.click("text=Kembalikan data dummy awal");
  await expect(page.locator(".pesan")).toHaveText("Data dummy dikembalikan ke kondisi awal.");
  const [budi, log] = await Promise.all([
    db.warga.findUniqueOrThrow({ where: { id_warga: 1 } }),
    db.log_aktivitas.count(),
  ]);
  expect([budi.nama_lengkap, log]).toEqual(["Budi Santoso", 23]);
});

test("Enter di kotak pilihan yang sudah terisi tidak mengganti pilihannya", async ({ page }) => {
  await masukKe(page, "sek", "/warga/516/ubah"); // KK 150, jauh di luar 50 pilihan pertama
  const awal = await page.locator("#f-kk").inputValue();
  expect(awal).toContain("9900********1150");
  await page.click("#f-kk");
  await page.keyboard.press("Enter");
  await expect(page.locator("#f-kk")).toHaveValue(awal);
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Escape");
  await expect(page.locator("#f-kk")).toHaveValue(awal);
});

test("pengajuan ulang mutasi pindah tidak mengirim NIK lengkap ke peramban", async ({ page, db }) => {
  const agus = await db.warga.findFirstOrThrow({ where: { nama_lengkap: "Agus Setiadi" } });
  await db.mutasi.create({
    data: {
      id_mutasi: 9, id_warga: agus.id_warga, id_pencatat: 2, id_verifikator: 1, jenis_mutasi: "Pindah",
      tanggal_peristiwa: new Date("2026-12-26T00:00:00Z"), keterangan: "", status_verifikasi: "Ditolak",
      catatan_verifikasi: "Lengkapi surat pengantar.", dibuat_pada: new Date(), diverifikasi_pada: new Date(),
    },
  });
  await masukKe(page, "sek", "/mutasi/9/ulang");
  await expect(page.locator("#f-warga")).toHaveValue("Agus Setiadi · 9900********0021");
  expect(await page.content()).not.toContain(agus.nik);
});

test("pesan sukses hanya tampil sekali walau dua aksi dilakukan di halaman yang sama", async ({ page }) => {
  await masukKe(page, "ketua", "/akun");
  await page.locator("tr", { hasText: "budi.santoso" }).getByText("Nonaktifkan").click();
  await expect(page.locator(".pesan")).toHaveText("Akun budi.santoso sekarang Nonaktif.");
  await page.locator("tr", { hasText: "dimas.pratama" }).getByText("Nonaktifkan").click();
  await expect(page.locator(".pesan")).toHaveText("Akun dimas.pratama sekarang Nonaktif.");
  await page.click("nav >> text=Log Aktivitas");
  await expect(page.locator("h1")).toHaveText("Log aktivitas");
  await expect(page.locator(".pesan")).toHaveCount(0);
});

test("Kembali mempertahankan saringan dan nomor halaman daftar", async ({ page }) => {
  await masukKe(page, "sek", "/warga?st=Aktif&hal=3");
  await page.click("#tabel-warga >> text=Lihat");
  await expect(page.locator("h1")).toHaveText("Rincian data warga");
  await page.click("text=Kembali");
  await expect(page).toHaveURL(/\/warga\?st=Aktif&hal=3$/);
  await page.goto("/kk?blok=C&hal=2");
  await page.click("#tabel-kk >> text=Ubah");
  await page.click("button:text-is('Simpan')");
  await expect(page.locator(".pesan")).toHaveText("Perubahan KK disimpan.");
  await expect(page).toHaveURL(/\/kk\?blok=C&hal=2$/);
});

test("fokus tetap di saringan setelah pilihannya diubah", async ({ page }) => {
  await masukKe(page, "ketua", "/log");
  await page.focus("#f-aksi");
  await page.selectOption("#f-aksi", "Setujui");
  await expect(page).toHaveURL(/aksi=Setujui/);
  await expect(page.locator("#f-aksi")).toBeFocused();
  await page.goBack();
  await expect(page.locator("#f-aksi")).toHaveValue("");
  await page.goto("/warga");
  await page.focus("#f-st");
  await page.selectOption("#f-st", "Pindah");
  await expect(page).toHaveURL(/st=Pindah/);
  await expect(page.locator("#f-st")).toBeFocused();
  await expect(page.locator("#f-st")).toHaveValue("Pindah");
});
