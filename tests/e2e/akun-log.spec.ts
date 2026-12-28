import { readFileSync } from "node:fs";
import type { Page } from "@playwright/test";
import { barisTabel, buka, cariWarga, expect, keluar, masuk, masukKe, pesan, pilihCari, teks, test, uji } from "./alat";

const PESAN_UMUM = "Nama pengguna atau kata sandi salah.";
const barisAkun = (page: Page, username: string) => page.locator("#tabel-akun tbody tr", { hasText: username });

async function tambahReza(page: Page): Promise<string> {
  await page.goto("/akun/baru");
  await pilihCari(page, "#f-a-warga", "Reza Wijaya");
  await page.fill("#f-a-user", "reza.wijaya");
  await page.selectOption("#f-a-peran", "Warga");
  await page.fill("#f-a-pass", "Reza2026aman");
  await page.click("#b-akun");
  return pesan(page);
}

async function tombol(page: Page, nama: string): Promise<void> {
  await page.getByRole("button", { name: nama, exact: true }).click();
}

uji(
  "TC-03", "FR-02", "Normal",
  "Ketua RT menambah akun untuk Reza Wijaya (peran Warga), lalu akun baru dipakai masuk",
  "Akun tersimpan berstatus Aktif dan dapat masuk ke Data KK Saya",
  async ({ page, db }) => {
    await masukKe(page, "ketua", "/akun");
    const p = await tambahReza(page);
    const u = await db.pengguna.findUniqueOrThrow({ where: { username: "reza.wijaya" } });
    await keluar(page);
    await masuk(page, ["reza.wijaya", "Reza2026aman"]);
    const judul = await teks(page, "h1");
    return {
      aktual: `${p} Status akun ${u.status_akun}, hash diawali ${u.password_hash.slice(0, 9)}; login akun baru membuka "${judul}"`,
      lulus:
        p === "Akun reza.wijaya dibuat." && u.status_akun === "Aktif" &&
        u.password_hash.startsWith("$argon2id$") && judul === "Data KK Saya",
    };
  },
);

uji(
  "TC-04", "FR-02", "Alternatif",
  "Ketua RT menonaktifkan akun budi.santoso, lalu Budi mencoba masuk dengan kata sandi benar",
  "Akun nonaktif tidak dapat masuk",
  async ({ page }) => {
    await masukKe(page, "ketua", "/akun");
    await barisAkun(page, "budi.santoso").getByText("Nonaktifkan").click();
    const p = await pesan(page);
    await keluar(page);
    await masuk(page, "budi");
    const p2 = await pesan(page);
    return {
      aktual: `"${p}" Percobaan masuk: "${p2}"`,
      lulus: p === "Akun budi.santoso sekarang Nonaktif." && p2 === "Akun ini tidak aktif. Hubungi Ketua RT.",
    };
  },
);

uji(
  "TC-05", "FR-02", "Normal",
  "Ketua RT mengatur ulang kata sandi dimas.pratama menjadi Dimas2027baru",
  "Kata sandi lama ditolak dan kata sandi baru diterima",
  async ({ page }) => {
    await masukKe(page, "ketua", "/akun");
    await barisAkun(page, "dimas.pratama").getByText("Atur ulang kata sandi").click();
    await page.fill("#f-r-pass", "Dimas2027baru");
    await page.click("#b-reset");
    const p = await pesan(page);
    await keluar(page);
    await masuk(page, "dimas");
    const lama = await pesan(page);
    await masuk(page, ["dimas.pratama", "Dimas2027baru"]);
    const judul = await teks(page, "h1");
    return {
      aktual: `Sandi lama: "${lama}"; sandi baru membuka "${judul}"`,
      lulus: p === "Kata sandi dimas.pratama diatur ulang." && lama === PESAN_UMUM && judul === "Data KK Saya",
    };
  },
);

uji(
  "TC-27", "FR-12", "Normal",
  "Ketua RT membuka Log Aktivitas setelah masuk",
  "Log memuat waktu, pengguna, aksi, entitas, dan ID entitas tanpa NIK lengkap",
  async ({ page }) => {
    await masukKe(page, "ketua", "/log");
    const kepala = await page.locator("#tabel-log thead th").allTextContents();
    const rows = await barisTabel(page, "#tabel-log");
    const adaNomor = /\d{16}/.test((await page.locator("#tabel-log").textContent()) ?? "");
    return {
      aktual: `Kolom: ${kepala.join(", ")}; baris teratas: ${rows[0].join(" | ")}; ${adaNomor ? "ada" : "tidak ada"} angka 16 digit`,
      lulus:
        kepala.join() === "Waktu,Pengguna,Aksi,Entitas,ID entitas" && rows.length === 24 &&
        rows[0].join("|") === "28 Des 2026, 09.12|ketua.rt07 (Ketua RT)|Login|PENGGUNA|1" && !adaNomor,
    };
  },
);

uji(
  "TC-30", "NFR-03", "Keamanan",
  "Memeriksa isi penyimpanan data setelah login dan setelah akun baru dibuat",
  "Semua kata sandi tersimpan sebagai hash Argon2id dan tidak ada kata sandi teks asli",
  async ({ page, db }) => {
    await masukKe(page, "ketua", "/akun");
    await tambahReza(page);
    const akun = await db.pengguna.findMany();
    const argon = akun.every((u) => /^\$argon2id\$v=19\$m=19456,t=2,p=1\$/.test(u.password_hash));
    const mentah = readFileSync(`.uji/uji-${test.info().parallelIndex}.db`, "latin1");
    const bocor = ["Ketua#2026", "Sekretaris#2026", "Warga#2026", "Reza2026aman"].filter((s) => mentah.includes(s));
    return {
      aktual: `${akun.length} akun, semua hash ${argon ? "berformat $argon2id$v=19$m=19456,t=2,p=1" : "TIDAK seragam"}; kata sandi teks asli ditemukan: ${bocor.length ? bocor.join(", ") : "tidak ada"}`,
      lulus: akun.length === 5 && argon && !bocor.length,
    };
  },
);

uji(
  "TC-34", "NFR-05", "Keterlacakan",
  "Menjalankan delapan aksi berurutan: login, tambah KK, ubah warga, catat mutasi, login Ketua, setujui mutasi, login Sekretaris, dan proses pengajuan",
  "Setiap aksi menambah tepat satu baris log, dan log tidak memuat NIK lengkap",
  async ({ page, db }) => {
    const selisih: string[] = [];
    let a = await db.log_aktivitas.count();
    const catat = async (label: string) => {
      const b = await db.log_aktivitas.count();
      selisih.push(`${label} +${b - a}`);
      a = b;
    };
    const masukLagi = async (akun: "ketua" | "sek", label: string) => {
      await masuk(page, akun);
      await page.waitForSelector("h1");
      await catat(label);
    };
    await buka(page);
    await masukLagi("sek", "login");

    await page.goto("/kk/baru");
    await page.fill("#f-nokk", "9900000000001152");
    await page.fill("#f-alamat", "Blok E");
    await page.fill("#f-nomor", "41");
    await tombol(page, "Simpan");
    await pesan(page);
    await catat("tambah KK");

    await page.goto("/warga");
    await cariWarga(page, "Dimas Pratama");
    await page.click("#tabel-warga >> text=Ubah");
    await page.fill("#f-kerja", "Pegawai swasta senior");
    await tombol(page, "Simpan");
    await expect(page.locator(".pesan")).toHaveText("Perubahan data Dimas Pratama disimpan.");
    await catat("ubah warga");

    await page.goto("/mutasi?jenis=Meninggal");
    await pilihCari(page, "#f-warga", "Sri Lestari");
    await page.fill("#f-tgl", "2026-12-27");
    await tombol(page, "Ajukan ke Ketua RT");
    await pesan(page);
    await catat("catat mutasi");

    await keluar(page);
    await masukLagi("ketua", "login Ketua");
    await page.goto("/verifikasi");
    await page.locator("[data-act=pilih-verif]", { hasText: "Sri Lestari" }).click();
    await expect(page.locator("article h2")).toHaveText("Sri Lestari");
    await tombol(page, "Setujui");
    await pesan(page);
    await catat("setujui mutasi");

    await keluar(page);
    await masukLagi("sek", "login");
    await page.goto("/pengajuan");
    await tombol(page, "Setujui dan terapkan");
    await pesan(page);
    await catat("proses pengajuan");

    const log = await db.log_aktivitas.findMany();
    const adaNomor = log.some((l) => /\d{16}/.test(Object.values(l).join(" ")));
    return {
      aktual: `Pertambahan log: ${selisih.join(", ")}; log ${adaNomor ? "memuat" : "tidak memuat"} angka 16 digit`,
      lulus: selisih.length === 8 && selisih.every((s) => s.endsWith("+1")) && !adaNomor,
    };
  },
);

test("aturan akun: isian salah ditolak dan akun sendiri tanpa aksi", async ({ page, aturJam }) => {
  await aturJam(0);
  await masukKe(page, "ketua", "/akun");
  await expect(barisAkun(page, "ketua.rt07")).toContainText("Akun Anda");
  await expect(barisAkun(page, "ketua.rt07").getByText("Nonaktifkan")).toHaveCount(0);
  await page.goto("/akun/1/sandi");
  await expect(page).toHaveURL(/\/akun$/);

  await page.goto("/akun/baru");
  // Raka Santoso berusia 14 tahun dan Budi Santoso sudah punya akun: keduanya tidak ditawarkan.
  await page.fill("#f-a-warga", "Raka Santoso");
  await expect(page.locator("[role=option]")).toHaveCount(0);
  await page.fill("#f-a-warga", "Budi Santoso");
  await expect(page.locator("[role=option]")).toHaveCount(0);
  await page.fill("#f-a-user", "Budi Santoso");
  await page.fill("#f-a-pass", "pendek");
  await page.click("#b-akun");
  await expect(page.locator("#f-a-warga-g")).toHaveText("Pilih warga.");
  await expect(page.locator("#f-a-user-g")).toHaveText("Gunakan 4 sampai 40 huruf kecil, angka, atau titik.");
  await expect(page.locator("#f-a-pass-g")).toHaveText("Minimal 8 karakter dan memuat huruf serta angka.");
  await page.fill("#f-a-user", "budi.santoso");
  await page.click("#b-akun");
  await expect(page.locator("#f-a-user-g")).toHaveText("Nama pengguna sudah dipakai.");
});

test("saringan aksi dan paginasi log", async ({ page, db, aturJam }) => {
  await aturJam(0);
  await db.log_aktivitas.createMany({
    data: Array.from({ length: 30 }, (_, i) => ({
      id_log: 24 + i, id_pengguna: 2, aksi: "Ubah", entitas: "WARGA", id_entitas: i + 1, waktu: new Date("2026-12-28T01:00:00Z"),
    })),
  });
  await masukKe(page, "ketua", "/log");
  expect(await barisTabel(page, "#tabel-log")).toHaveLength(25);
  await page.click("text=Berikutnya");
  await expect(page.locator("main")).toContainText("Menampilkan 26–50 dari 54 catatan");
  await page.selectOption("#f-aksi", "Setujui");
  await expect(page.locator("main")).toContainText("Menampilkan 6 catatan · 25 catatan per halaman");
  expect((await barisTabel(page, "#tabel-log")).every((r) => r[2] === "Setujui")).toBe(true);
});
