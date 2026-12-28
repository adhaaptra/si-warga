import type { Page } from "@playwright/test";
import { expect, keluar, masuk, masukKe, pesan, teks, test, uji } from "./alat";

const PONSEL = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };

const anggotaKK = (page: Page) =>
  page.locator("#anggota-kk > li").evaluateAll((kartu) =>
    kartu.map((k) => ({
      nama: k.querySelector("h3")?.textContent ?? "",
      isi: [...k.querySelectorAll("dd")].map((d) => d.textContent ?? ""), // NIK, tanggal lahir, pekerjaan
    })),
  );

const pengajuanTeratas = async (page: Page) => {
  const kartu = page.locator("#daftar-pengajuan > li").first();
  return { status: await kartu.locator(".teks-cap").first().textContent(), isi: (await kartu.textContent()) ?? "" };
};

async function masukSebagai(page: Page, akun: "dimas" | "sek", jalur: string): Promise<void> {
  await keluar(page);
  await masuk(page, akun);
  await page.waitForSelector("h1");
  await page.goto(jalur);
}

uji(
  "TC-21", "FR-09", "Normal",
  "Dimas Pratama (Warga) membuka Data KK Saya",
  "Hanya anggota KK sendiri yang tampil; NIK anggota lain tersamar",
  async ({ page }) => {
    await masukKe(page, "dimas", "/kk-saya");
    const rows = await anggotaKK(page);
    return {
      aktual: `Baris: ${rows.map((r) => `${r.nama} ${r.isi[0]}`).join("; ")}`,
      lulus: rows.length === 2 && rows[0].isi[0] === "9900********0006" && rows[1].isi[0] === "9900000000000007",
    };
  },
  PONSEL,
);

uji(
  "TC-22", "FR-10", "Normal",
  "Dimas mengajukan perbaikan pekerjaan dirinya menjadi Wiraswasta beserta alasan",
  "Pengajuan berstatus Diajukan dengan tenggat 3 x 24 jam; data asli belum berubah",
  async ({ page, db }) => {
    await masukKe(page, "dimas", "/ajukan");
    await page.selectOption("#f-p-anggota", { label: "Dimas Pratama" });
    await page.selectOption("#f-p-kolom", "pekerjaan");
    const bantuan = await teks(page, "#f-p-kolom-g");
    await page.fill("#f-p-nilai", "Wiraswasta");
    await page.fill("#f-p-alasan", "Sudah membuka usaha sendiri sejak November 2026.");
    await page.click("#b-kirim");
    await page.waitForSelector("text=Pengajuan terkirim");
    const p = await db.pengajuan_perbaikan.findFirstOrThrow({ orderBy: { id_pengajuan: "desc" }, include: { warga: true } });
    const jam = (p.tenggat_pada.getTime() - p.diajukan_pada.getTime()) / 3_600_000;
    return {
      aktual: `Status ${p.status_pengajuan}, diajukan ${p.diajukan_pada.toISOString()}, tenggat ${p.tenggat_pada.toISOString()} (${jam} jam); pekerjaan di data warga tetap "${p.warga.pekerjaan}"`,
      lulus:
        bantuan === "Nilai saat ini: Pegawai swasta" && p.status_pengajuan === "Diajukan" && jam === 72 &&
        p.warga.pekerjaan === "Pegawai swasta" && p.nilai_usulan === "Wiraswasta",
    };
  },
  PONSEL,
);

uji(
  "TC-23", "FR-10", "Input tidak valid",
  "Dimas mengirim pengajuan perbaikan dengan alasan kosong",
  "Muncul validasi dan pengajuan tidak tersimpan",
  async ({ page, db }) => {
    await masukKe(page, "dimas", "/ajukan");
    await page.selectOption("#f-p-anggota", { label: "Dimas Pratama" });
    await page.selectOption("#f-p-kolom", "pekerjaan");
    await page.fill("#f-p-nilai", "Wiraswasta");
    await page.click("#b-kirim");
    const g = await teks(page, "#f-p-alasan-g");
    const jumlah = await db.pengajuan_perbaikan.count();
    return {
      aktual: `Pesan: "${g}"; jumlah pengajuan tetap ${jumlah}`,
      lulus: g === "Alasan wajib diisi." && jumlah === 1,
    };
  },
);

uji(
  "TC-24", "FR-10, NFR-01", "Alternatif",
  "Nilai pilihan anggota diubah lewat alat pengembang menjadi Budi Santoso (KK lain), lalu formulir dikirim",
  "Sistem menolak akses dan pengajuan tidak tersimpan",
  async ({ page, db }) => {
    await masukKe(page, "dimas", "/ajukan");
    await page.selectOption("#f-p-kolom", "pekerjaan");
    await page.fill("#f-p-nilai", "Guru");
    await page.fill("#f-p-alasan", "Uji akses ke anggota KK lain");
    const budi = await db.warga.findFirstOrThrow({ where: { nama_lengkap: "Budi Santoso" } });
    await page.locator("#f-p-anggota").evaluate((e, v) => {
      const pilihan = e as HTMLSelectElement;
      pilihan.options[1].value = v;
      pilihan.value = v;
    }, String(budi.id_warga));
    await page.click("#b-kirim");
    const p = await pesan(page);
    const jumlah = await db.pengajuan_perbaikan.count();
    return {
      aktual: `Pesan: "${p}"; jumlah pengajuan tetap ${jumlah}`,
      lulus: p === "Akses ditolak. Anda hanya dapat mengajukan perbaikan untuk anggota KK sendiri." && jumlah === 1,
    };
  },
);

uji(
  "TC-25", "FR-11", "Normal",
  "Sekretaris RT menyetujui pengajuan perbaikan pekerjaan Maya Lestari menjadi Pedagang, lalu Dimas memeriksa hasilnya",
  "Status Disetujui, data warga berubah, dan warga dapat melihat hasilnya",
  async ({ page }) => {
    await masukKe(page, "sek", "/pengajuan");
    const sisa = await page.locator("[data-act=pilih-peng]").first().innerText();
    await page.click("text=Setujui dan terapkan");
    const p = await pesan(page);
    await masukSebagai(page, "dimas", "/kk-saya");
    const [maya] = await anggotaKK(page);
    await page.goto("/status-pengajuan");
    const st = await pengajuanTeratas(page);
    return {
      aktual: `"${p}" Pekerjaan Maya di Data KK Saya: ${maya.isi[2]}; status yang dilihat warga: ${st.status}`,
      lulus:
        /Sisa 5[12] jam \d+ menit/.test(sisa) && p === "Pengajuan disetujui dan data Maya Lestari diperbarui." &&
        maya.isi[2] === "Pedagang" && st.status === "Disetujui",
    };
  },
);

uji(
  "TC-26", "FR-11", "Input tidak valid",
  "Sekretaris RT menolak pengajuan tanpa catatan, lalu menolak dengan catatan",
  "Penolakan tanpa catatan ditolak sistem; penolakan dengan catatan berstatus Ditolak dan catatannya terlihat oleh warga",
  async ({ page, db }) => {
    const CATATAN = "Mohon datang membawa keterangan usaha dari kelurahan.";
    await masukKe(page, "sek", "/pengajuan");
    await page.click("button:text-is(\"Tolak\")");
    await expect(page.locator("#f-catatan-p")).toHaveAttribute("aria-invalid", "true");
    const g = await teks(page, "#f-catatan-p-g");
    const sebelum = await db.pengajuan_perbaikan.findUniqueOrThrow({ where: { id_pengajuan: 1 } });
    await page.fill("#f-catatan-p", CATATAN);
    await page.click("button:text-is(\"Tolak\")");
    await page.waitForSelector("#tabel-pengajuan"); // riwayat muncul setelah penolakan tersimpan
    const p = await pesan(page);
    await masukSebagai(page, "dimas", "/status-pengajuan");
    const st = await pengajuanTeratas(page);
    const maya = await db.warga.findFirstOrThrow({ where: { nama_lengkap: "Maya Lestari" } });
    return {
      aktual: `Tanpa catatan: "${g}" (status ${sebelum.status_pengajuan}); dengan catatan: warga melihat status ${st.status} dan catatan "${st.isi.includes(CATATAN) ? CATATAN : "-"}"`,
      lulus:
        g === "Catatan wajib diisi jika pengajuan ditolak." && sebelum.status_pengajuan === "Diajukan" &&
        p === "Pengajuan ditolak. Warga dapat melihat catatan penolakan." &&
        st.status === "Ditolak" && st.isi.includes(CATATAN) && maya.pekerjaan === "Mengurus rumah tangga",
    };
  },
);

test("nilai usulan diperiksa sesuai kolomnya", async ({ page, aturJam }) => {
  await aturJam(0);
  await masukKe(page, "dimas", "/ajukan");
  await page.selectOption("#f-p-anggota", { label: "Dimas Pratama" });
  await page.fill("#f-p-alasan", "Uji validasi");
  const kirim = async (kolom: string, isi: (p: Page) => Promise<unknown>) => {
    await page.selectOption("#f-p-kolom", kolom);
    await isi(page);
    await page.click("#b-kirim");
    await expect(page.locator("#f-p-nilai")).toHaveAttribute("aria-invalid", "true");
    await expect(page.locator("#b-kirim")).toBeEnabled();
    return teks(page, "#f-p-nilai-g");
  };
  expect(await kirim("no_hp", (p) => p.fill("#f-p-nilai", "12345"))).toBe("Nomor HP diawali 08 dan berisi 10 sampai 13 digit.");
  expect(await kirim("tanggal_lahir", (p) => p.fill("#f-p-nilai", "2027-01-01"))).toBe("Tanggal lahir tidak boleh di masa depan.");
  expect(await kirim("status_perkawinan", (p) => p.selectOption("#f-p-nilai", "Belum kawin"))).toBe("Nilai usulan sama dengan data saat ini.");
  expect(await kirim("nama_lengkap", (p) => p.fill("#f-p-nilai", "Dimas 2"))).toBe("Nama hanya boleh berisi huruf dan tanda baca nama.");
});

test("warga tidak bisa melihat pengajuan milik pengguna lain", async ({ page, aturJam }) => {
  await aturJam(0);
  await masukKe(page, "budi", "/status-pengajuan");
  await expect(page.locator("main")).toContainText("Belum ada pengajuan.");
  await page.goto("/ajukan?terkirim=1");
  await expect(page.locator("main")).not.toContainText("Pengajuan terkirim");
  await expect(page.locator("#f-p-anggota")).toBeVisible();
});
