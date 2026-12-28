import type { Page } from "@playwright/test";
import { barisTabel, expect, isiWarga, keluar, masuk, masukKe, pesan, pilihCari, teks, test, uji } from "./alat";

const antrean = (page: Page, nama: string) => page.locator("[data-act=pilih-verif]", { hasText: nama });

/** Mencatat mutasi pindah atau meninggal lewat formulir. */
async function catatKeluar(page: Page, jenis: string, nama: string, tanggal: string, ket = ""): Promise<void> {
  await page.goto(`/mutasi?jenis=${jenis}`);
  await pilihCari(page, "#f-warga", nama);
  await page.fill("#f-tgl", tanggal);
  await page.fill("#f-ket", ket);
  await page.click("#b-ajukan");
}

uji(
  "TC-13", "FR-06", "Normal",
  "Sekretaris RT mencatat mutasi lahir Kenzo Santoso (KK 9900000000001001) tanpa NIK, tanggal 20-12-2026",
  "Mutasi berstatus Diajukan, warga baru berstatus Menunggu, dan masuk antrean Ketua RT",
  async ({ page, db }) => {
    await masukKe(page, "sek", "/mutasi");
    await isiWarga(page, { nama: "Kenzo Santoso", kk: "1001", jk: "L", tempat: "Bandung", hub: "Anak" });
    await page.fill("#f-tgl", "2026-12-20");
    await page.fill("#f-ket", "Surat keterangan lahir dari bidan sudah diperiksa");
    const lembar = await page.locator("#pratinjau").innerText();
    await page.click("#b-ajukan");
    const p = await pesan(page);
    const w = await db.warga.findFirstOrThrow({ where: { nama_lengkap: "Kenzo Santoso" }, include: { mutasi: true } });
    const antre = await db.mutasi.count({ where: { status_verifikasi: "Diajukan" } });
    const [m] = w.mutasi;
    return {
      aktual: `"${p}" Status mutasi ${m.status_verifikasi}, status warga ${w.status_warga}, NIK ${w.nik ?? "kosong"}, antrean Diajukan ${antre}`,
      lulus:
        p === "Mutasi lahir atas nama Kenzo Santoso tersimpan berstatus Diajukan dan masuk antrean Ketua RT." &&
        m.status_verifikasi === "Diajukan" && w.status_warga === "Menunggu" && !w.nik && antre === 3 &&
        w.tanggal_lahir.toISOString().startsWith("2026-12-20") &&
        ["Kenzo Santoso", "9900********1001", "Blok A No. 5", "20 Desember 2026"].every((t) => lembar.includes(t)),
    };
  },
);

uji(
  "TC-14", "FR-06", "Input tidak valid",
  "Mencatat mutasi pindah Agus Setiadi dengan tanggal 15-01-2027 (masa depan)",
  "Sistem menolak tanggal masa depan dan mutasi tidak tersimpan",
  async ({ page, db }) => {
    await masukKe(page, "sek", "/mutasi");
    await catatKeluar(page, "Pindah", "Agus Setiadi", "2027-01-15");
    const g = await teks(page, "#f-tgl-g");
    const jumlah = await db.mutasi.count();
    return {
      aktual: `Pesan: "${g}"; jumlah mutasi tetap ${jumlah}`,
      lulus: g === "Tanggal peristiwa tidak boleh di masa depan." && jumlah === 8,
    };
  },
);

uji(
  "TC-15", "FR-07", "Normal",
  "Sekretaris RT mencatat mutasi pindah Agus Setiadi (26-12-2026), lalu Ketua RT menyetujuinya",
  "Status mutasi Disetujui dan status warga menjadi Pindah",
  async ({ page, db }) => {
    await masukKe(page, "sek", "/mutasi");
    await catatKeluar(page, "Pindah", "Agus Setiadi", "2026-12-26", "Pindah ke Kabupaten Garut, surat pengantar sudah diperiksa");
    await pesan(page);
    const sebelum = await db.warga.findFirstOrThrow({ where: { nama_lengkap: "Agus Setiadi" } });
    await keluar(page);
    await masuk(page, "ketua");
    await page.waitForSelector("h1");
    await page.goto("/verifikasi");
    await antrean(page, "Agus Setiadi").click();
    await expect(page.locator("article h2")).toHaveText("Agus Setiadi");
    await page.click("button:text-is(\"Setujui\")");
    const p = await pesan(page);
    const cap = await page.locator("#cap-verifikasi").textContent();
    const [w, m] = await Promise.all([
      db.warga.findFirstOrThrow({ where: { nama_lengkap: "Agus Setiadi" } }),
      db.mutasi.findFirstOrThrow({ orderBy: { id_mutasi: "desc" } }),
    ]);
    return {
      aktual: `"${p}" Mutasi ${m.status_verifikasi} oleh id_pengguna ${m.id_verifikator}, status warga ${w.status_warga}`,
      lulus:
        p === "Mutasi pindah Agus Setiadi disetujui. Status warga menjadi Pindah." &&
        sebelum.status_warga === "Aktif" && m.status_verifikasi === "Disetujui" && w.status_warga === "Pindah" &&
        m.id_verifikator === 1 && cap === "DisetujuiRT 07 · 28.12.2026",
    };
  },
);

uji(
  "TC-16", "FR-07", "Input tidak valid",
  "Ketua RT memilih Tolak pada mutasi datang Rina Amelia tanpa mengisi catatan",
  "Tindakan ditolak sistem dan status tetap Diajukan",
  async ({ page, db }) => {
    await masukKe(page, "ketua", "/verifikasi");
    await antrean(page, "Rina Amelia").click();
    await expect(page.locator("article h2")).toHaveText("Rina Amelia");
    await page.click("button:text-is(\"Tolak\")");
    const g = await teks(page, "#f-catatan-g");
    await expect(page.locator("#f-catatan")).toHaveAttribute("aria-invalid", "true");
    const galat = await teks(page, "#f-catatan-g");
    const m = await db.mutasi.findUniqueOrThrow({ where: { id_mutasi: 8 } });
    return {
      aktual: `Pesan: "${galat}"; status mutasi ${m.status_verifikasi}`,
      lulus: g !== "" && galat === "Catatan wajib diisi jika mutasi ditolak." && m.status_verifikasi === "Diajukan",
    };
  },
);

uji(
  "TC-17", "FR-07", "Alternatif",
  "Ketua RT menolak mutasi Rina Amelia dengan catatan, lalu Sekretaris RT mengajukan ulang dengan tanggal datang 03-11-2026",
  "Mutasi lama Ditolak dan tetap tersimpan, warga tetap Menunggu, mutasi baru berstatus Diajukan",
  async ({ page, db }) => {
    const CATATAN = "Tanggal datang tidak sesuai surat pindah. Mohon diperiksa ulang.";
    await masukKe(page, "ketua", "/verifikasi");
    await antrean(page, "Rina Amelia").click();
    await expect(page.locator("article h2")).toHaveText("Rina Amelia");
    await page.fill("#f-catatan", CATATAN);
    await page.click("button:text-is(\"Tolak\")");
    const p = await pesan(page);
    await expect(page.locator("article")).toContainText(CATATAN);
    await keluar(page);
    await masuk(page, "sek");
    await page.waitForSelector("h1");
    await page.goto("/mutasi/riwayat");
    await page.locator("tr", { hasText: "Rina Amelia" }).getByText("Ajukan ulang").click();
    const spanduk = await pesan(page);
    const jumlahWarga = await db.warga.count();
    await page.fill("#f-tgl", "2026-11-03");
    await page.click("#b-ajukan");
    await expect(page.locator(".pesan")).toContainText("tersimpan berstatus Diajukan");
    const w = await db.warga.findFirstOrThrow({
      where: { nama_lengkap: "Rina Amelia" },
      include: { mutasi: { orderBy: { id_mutasi: "asc" } } },
    });
    const riwayat = w.mutasi.map((m) => ({ ...m, tgl: m.tanggal_peristiwa.toISOString().slice(0, 10) }));
    const masihAdaTombol = await page.getByText("Ajukan ulang").count();
    return {
      aktual: `"${p}" Riwayat mutasi Rina: ${riwayat.map((m) => `#${m.id_mutasi} ${m.status_verifikasi} (${m.tgl})`).join(", ")}; status warga ${w.status_warga}`,
      lulus:
        p === "Mutasi datang Rina Amelia ditolak. Status warga tetap Menunggu." &&
        spanduk === `Pengajuan ulang mutasi datang yang ditolak. Catatan Ketua RT: “${CATATAN}”` &&
        riwayat.length === 2 && riwayat[0].status_verifikasi === "Ditolak" && riwayat[1].status_verifikasi === "Diajukan" &&
        riwayat[1].tgl === "2026-11-03" && w.status_warga === "Menunggu" && masihAdaTombol === 0 &&
        jumlahWarga === (await db.warga.count()),
    };
  },
);

uji(
  "TC-33", "NFR-04", "Privasi",
  "Memeriksa setiap sel NIK dan nomor KK pada daftar Data Warga, Data KK, dan antrean verifikasi",
  "Semua nomor pada daftar tersamar dengan pola 9900********0001",
  async ({ page }) => {
    const POLA = /^\d{4}\*{8}\d{4}$|^\(belum terbit\)$/;
    const sel: string[] = [];
    await masukKe(page, "sek", "/warga");
    for (const hal of [1, 2, 3]) {
      await page.goto(`/warga?hal=${hal}`);
      sel.push(...(await barisTabel(page, "#tabel-warga")).flatMap((r) => [r[2], r[3]]));
    }
    await page.goto("/kk");
    sel.push(...(await barisTabel(page, "#tabel-kk")).map((r) => r[0]));
    await keluar(page);
    await masuk(page, "ketua");
    await page.waitForSelector("h1");
    await page.goto("/verifikasi");
    const rincian = async (label: string) =>
      (await page.locator("article dl > div", { has: page.getByText(label, { exact: true }) }).locator("dd").textContent()) ?? "";
    sel.push(await rincian("NIK"), (await rincian("Nomor KK")).split(" · ")[0]);
    const salah = sel.filter((s) => !POLA.test(s));
    return {
      aktual: `${sel.length} sel nomor diperiksa; ${salah.length ? `${salah.length} tidak tersamar` : "semua tersamar"} (contoh: ${sel[0]})`,
      lulus: !salah.length && sel.length > 100,
    };
  },
);

test("dua tab memutuskan mutasi yang sama: hanya keputusan pertama yang berlaku", async ({ page, context, db, aturJam }) => {
  await aturJam(0);
  await masukKe(page, "ketua", "/verifikasi?id=7");
  const tabLain = await context.newPage();
  await tabLain.goto("/verifikasi?id=7");
  await page.click("button:text-is(\"Setujui\")");
  await pesan(page);
  const log = await db.log_aktivitas.count();
  await tabLain.fill("#f-catatan", "Terlambat menolak");
  await tabLain.click("button:text-is(\"Tolak\")");
  await expect(tabLain.locator("#cap-verifikasi")).toContainText("Disetujui");
  const m = await db.mutasi.findUniqueOrThrow({ where: { id_mutasi: 7 }, include: { warga: true } });
  expect([m.status_verifikasi, m.catatan_verifikasi, m.warga.status_warga]).toEqual(["Disetujui", null, "Aktif"]);
  expect(await db.log_aktivitas.count()).toBe(log);
});

test("warga dengan mutasi Diajukan tidak bisa dicatat dua kali", async ({ page, db, aturJam }) => {
  await aturJam(0);
  await masukKe(page, "sek", "/mutasi");
  await catatKeluar(page, "Meninggal", "Sri Lestari", "2026-12-27");
  await expect(page.locator(".pesan")).toContainText("Mutasi meninggal atas nama Sri Lestari");
  await page.goto("/mutasi?jenis=Pindah");
  await page.fill("#f-warga", "Sri Lestari");
  await expect(page.locator("[role=option]")).toHaveCount(0);
  // Nilai formulir diubah lewat alat pengembang: server tetap menolak.
  const sri = await db.warga.findFirstOrThrow({ where: { nama_lengkap: "Sri Lestari" } });
  await pilihCari(page, "#f-warga", "Agus Setiadi");
  await page.locator("input[name=id_warga]").evaluate((e, v) => ((e as HTMLInputElement).value = v), String(sri.id_warga));
  await page.locator("#f-tgl").evaluate((e) => ((e as HTMLInputElement).value = "2026-12-27"));
  await page.click("#b-ajukan");
  await expect(page.locator("#f-warga-g")).toHaveText("Warga ini masih memiliki mutasi yang menunggu verifikasi.");
});
