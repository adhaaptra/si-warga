import type { Page } from "@playwright/test";
import { barisTabel, cariWarga, expect, isiWarga, masukKe, pesan, pilihCari, teks, test, uji } from "./alat";

const isiKK = async (page: Page, no_kk: string, alamat: string, nomor: string): Promise<void> => {
  await page.fill("#f-nokk", no_kk);
  await page.fill("#f-alamat", alamat);
  await page.fill("#f-nomor", nomor);
  await page.click("text=Simpan");
};

const LUKMAN = {
  nama: "Lukman Hakim", nik: "9900000000000600", kk: "1011", jk: "L", tempat: "Bandung",
  lahir: "2004-05-17", kawin: "Belum kawin", hub: "Anak", kerja: "Mahasiswa",
} as const;

uji(
  "TC-06", "FR-03", "Normal",
  "Sekretaris RT menambah KK 9900000000001151, Blok F No. 40",
  "KK tersimpan dan tampil pada daftar dengan nomor tersamar",
  async ({ page, db }) => {
    await masukKe(page, "sek", "/kk");
    await page.click("text=Tambah KK");
    await isiKK(page, "9900000000001151", "Blok F", "40");
    const p = await pesan(page);
    const rows = await barisTabel(page, "#tabel-kk");
    const jumlah = await db.kartu_keluarga.count();
    return {
      aktual: `"${p}" Daftar menampilkan ${rows.length} baris: ${rows.map((r) => `${r[0]} ${r[1]}`).join("; ")}; jumlah KK ${jumlah}`,
      lulus:
        p === "KK 9900********1151 ditambahkan." &&
        rows.length === 1 && rows[0][0] === "9900********1151" && rows[0][1] === "Blok F No. 40" && jumlah === 151,
    };
  },
);

uji(
  "TC-07", "FR-03", "Input tidak valid",
  "Menyimpan KK dengan nomor 15 digit, lalu dengan nomor 9900000000001003 yang sudah terdaftar",
  "Kedua percobaan ditolak dengan pesan validasi dan tidak tersimpan",
  async ({ page, db }) => {
    await masukKe(page, "sek", "/kk/baru");
    await isiKK(page, "990000000000115", "Blok F", "40");
    const g1 = await teks(page, "#f-nokk-g");
    await page.fill("#f-nokk", "9900000000001003");
    await page.click("text=Simpan");
    await expect(page.locator("#f-nokk-g")).not.toHaveText(g1);
    const g2 = await teks(page, "#f-nokk-g");
    const jumlah = await db.kartu_keluarga.count();
    return {
      aktual: `Pesan 1: "${g1}"; pesan 2: "${g2}"; jumlah KK tetap ${jumlah}`,
      lulus: g1 === "Nomor KK harus 16 digit angka." && g2 === "Nomor KK sudah terdaftar." && jumlah === 150,
    };
  },
);

uji(
  "TC-08", "FR-04", "Normal",
  "Sekretaris RT menambah data awal warga Lukman Hakim (NIK 9900000000000600) dengan semua kolom wajib terisi",
  "Data tersimpan berstatus Aktif dan tampil pada daftar",
  async ({ page, db }) => {
    await masukKe(page, "sek", "/warga");
    await page.click("text=Tambah data awal");
    await isiWarga(page, LUKMAN);
    await page.click("text=Simpan");
    const p = await pesan(page);
    const rows = await barisTabel(page, "#tabel-warga");
    const [w, jumlah] = await Promise.all([
      db.warga.findUnique({ where: { nik: LUKMAN.nik } }),
      db.warga.count(),
    ]);
    return {
      aktual: `"${p}" Baris daftar: ${rows.map((r) => r.slice(1, 7).join(" | ")).join("; ")}; jumlah data warga ${jumlah}`,
      lulus: w?.status_warga === "Aktif" && rows.length === 1 && rows[0][1] === "Lukman Hakim" && jumlah === 517,
    };
  },
);

uji(
  "TC-09", "FR-04", "Input tidak valid",
  "Menyimpan data warga dengan NIK 15 digit dan nama lengkap kosong",
  "Kolom ditandai, pesan validasi muncul, dan data tidak tersimpan",
  async ({ page, db }) => {
    await masukKe(page, "sek", "/warga/baru");
    await isiWarga(page, { ...LUKMAN, nama: "", nik: "990000000000060" });
    await page.click("text=Simpan");
    const g1 = await teks(page, "#f-nik-g");
    const g2 = await teks(page, "#f-nama-g");
    const ditandai = await page.locator("[aria-invalid=true]").evaluateAll((e) => e.map((x) => x.id));
    const fokus = await page.evaluate(() => document.activeElement?.id);
    const jumlah = await db.warga.count();
    return {
      aktual: `Kolom ditandai: ${ditandai.join(", ")}; pesan: "${g1}" dan "${g2}"; fokus di ${fokus}; jumlah data tetap ${jumlah}`,
      lulus:
        g1 === "NIK harus 16 digit angka." && g2 === "Nama lengkap wajib diisi." &&
        ditandai.join() === "f-nama,f-nik" && fokus === "f-nama" && jumlah === 516,
    };
  },
);

uji(
  "TC-10", "FR-04", "Input tidak valid",
  "Menyimpan data warga dengan NIK 9900000000000007 yang sudah dipakai Dimas Pratama",
  "Sistem menolak NIK ganda dan data tidak tersimpan",
  async ({ page, db }) => {
    await masukKe(page, "sek", "/warga/baru");
    await isiWarga(page, { ...LUKMAN, nik: "9900000000000007" });
    await page.click("text=Simpan");
    const g = await teks(page, "#f-nik-g");
    const jumlah = await db.warga.count();
    return {
      aktual: `Pesan: "${g}"; jumlah data tetap ${jumlah}`,
      lulus: g === "NIK sudah terdaftar pada data warga lain." && jumlah === 516,
    };
  },
);

uji(
  "TC-11", "FR-05", "Normal",
  'Mencari "Dimas", NIK 9900000000000006, nomor KK 9900000000001001, filter status Pindah, serta filter Menunggu + Perempuan',
  "Hanya data yang cocok yang tampil",
  async ({ page }) => {
    await masukKe(page, "sek", "/warga");
    const nama = async (q: string, st = "", jk = "") => (await cariWarga(page, q, st, jk)).map((r) => r[1]);
    const a = await nama("Dimas");
    const b = await nama("9900000000000006");
    const c = await nama("9900000000001001");
    const e = await nama("", "Pindah");
    const f = await nama("", "Menunggu", "P");
    const tanpaNikDiUrl = !/\d{16}/.test(page.url());
    return {
      aktual: `"Dimas": ${a.join(", ")}; NIK: ${b.join(", ")}; nomor KK: ${c.join(", ")}; Pindah: ${e.join(", ")}; Menunggu + P: ${f.join(", ")}`,
      lulus:
        a.join() === "Dimas Pratama" && b.join() === "Maya Lestari" &&
        c.length === 4 && c.every((n) => / Santoso$|Wulandari/.test(n)) &&
        e.join() === "Andi Nugroho" && f.sort().join() === "Bayi Kirana,Rina Amelia" && tanpaNikDiUrl,
    };
  },
);

uji(
  "TC-12", "FR-05", "Alternatif",
  'Mencari kata kunci "Zulkarnaen" yang tidak ada pada data',
  "Muncul pesan data tidak ditemukan",
  async ({ page }) => {
    await masukKe(page, "ketua", "/warga");
    await cariWarga(page, "Zulkarnaen");
    const t = await teks(page, "#tabel-warga-kosong");
    const adaTabel = await page.locator("#tabel-warga").isVisible();
    return {
      aktual: `Pesan: "${t}"; tabel ${adaTabel ? "masih tampil" : "tidak ditampilkan"}`,
      lulus: t === "Data tidak ditemukan." && !adaTabel,
    };
  },
);

uji(
  "TC-29", "NFR-02", "Kinerja",
  "Data warga ditambah menjadi 1.000 baris dummy, lalu dilakukan 20 pencarian nama, NIK, dan nomor KK",
  "Minimal 19 dari 20 pencarian tampil paling lama 2 detik",
  async ({ page, db }) => {
    const NAMA = ["Bima", "Cahya", "Dwi", "Elang", "Fikri", "Gani", "Hesti", "Ilham", "Juwita", "Kemal"];
    const awal = await db.warga.count();
    await db.warga.createMany({
      data: Array.from({ length: 1000 - awal }, (_, n) => {
        const i = n + 1;
        return {
          id_warga: awal + i, id_kk: 11 + (i % 139), nik: `99${String(700 + i).padStart(14, "0")}`,
          nama_lengkap: `${NAMA[i % 10]} Uji ${i}`, jenis_kelamin: i % 2 ? "L" : "P", tempat_lahir: "Bandung",
          tanggal_lahir: new Date(`1990-01-0${1 + (i % 9)}T00:00:00Z`), status_perkawinan: "Belum kawin",
          hubungan_keluarga: "Lainnya", status_warga: "Aktif", dibuat_pada: new Date("2026-12-28T01:00:00Z"),
        };
      }),
    });
    await masukKe(page, "sek", "/warga");
    const jumlah = await db.warga.count();
    const KATA = [
      "Dimas", "Santoso", "Lestari", "Hidayat", "Uji 250", "Kemal", "Agus", "Rina", "Wijaya", "Putri",
      "9900000000000006", "9900000000000123", "9900000000000950", "99000000000002", "9900000000001001",
      "9900000000001050", "9900000000001150", "Zulkarnaen", "a", "Pratama",
    ];
    const waktu: number[] = [];
    for (const kata of KATA) {
      // Dari menekan Cari sampai hasil dari server sudah tergambar di layar.
      const ms = await page.evaluate(
        (q) =>
          new Promise<number>((selesai) => {
            const mulai = performance.now();
            const kotak = document.querySelector<HTMLInputElement>("#q-warga")!;
            kotak.value = q;
            kotak.form!.requestSubmit();
            const cek = () =>
              document.querySelector("#q-warga")?.getAttribute("value") === q
                ? requestAnimationFrame(() => selesai(performance.now() - mulai))
                : requestAnimationFrame(cek);
            cek();
          }),
        kata,
      );
      waktu.push(ms);
    }
    const ok = waktu.filter((t) => t <= 2000).length;
    const urut = [...waktu].sort((a, b) => a - b);
    return {
      aktual: `Jumlah data ${jumlah}; ${ok} dari 20 pencarian ≤ 2 detik; median ${urut[9].toFixed(0)} ms, terlama ${urut[19].toFixed(0)} ms`,
      lulus: jumlah === 1000 && ok >= 19,
    };
  },
);

test("isian tetap terisi setelah validasi gagal", async ({ page, aturJam }) => {
  await aturJam(0);
  await masukKe(page, "sek", "/warga/baru");
  await isiWarga(page, { ...LUKMAN, nik: "123" });
  await page.click("text=Simpan");
  await expect(page.locator(".pesan")).toHaveText("Periksa kembali kolom yang ditandai.");
  await expect(page.locator("#f-nama")).toHaveValue("Lukman Hakim");
  await expect(page.locator("#f-kk")).toHaveValue(/^9900\*{8}1011/);
  await expect(page.locator("#f-jk-L")).toBeChecked();
  await expect(page.locator("#f-lahir")).toHaveValue("2004-05-17");
  await expect(page.locator("#f-hub")).toHaveValue("Anak");
  await page.click("#f-kk"); // daftar dibuka lagi: sorotan tetap di KK yang sudah dipilih
  await expect(page.locator("[role=option][aria-selected=true]")).toContainText("1011");
  await page.fill("#f-nik", LUKMAN.nik);
  await page.click("text=Simpan");
  await expect(page.locator(".pesan")).toHaveText("Data Lukman Hakim tersimpan dan tampil pada daftar.");
});

test("aturan KK: dua kepala keluarga dan panjang kolom ditolak", async ({ page, aturJam }) => {
  await aturJam(0);
  await masukKe(page, "sek", "/warga/baru");
  await isiWarga(page, { ...LUKMAN, kk: "1001", hub: "Kepala Keluarga" });
  await page.click("text=Simpan");
  expect(await teks(page, "#f-hub-g")).toBe("KK ini sudah memiliki kepala keluarga (Budi Santoso).");
  await page.goto("/kk/baru");
  await page.locator("#f-nomor").evaluate((e) => e.removeAttribute("maxlength"));
  await isiKK(page, "9900000000001152", "Blok F", "12345678901");
  expect(await teks(page, "#f-nomor-g")).toBe("Maksimal 10 karakter.");
});

test("Ketua RT membuka rincian KK dalam mode baca", async ({ page, aturJam }) => {
  await aturJam(0);
  await masukKe(page, "ketua", "/kk/1");
  await expect(page.locator("main")).toContainText("9900000000001001");
  await expect(page.locator("main")).not.toContainText("9900000000000001");
  await expect(page.locator("main >> text=Ubah")).toHaveCount(0);
  expect((await page.goto("/kk/1/ubah"))?.status()).toBe(403);
  expect((await page.goto("/kk/baru"))?.status()).toBe(403);
  expect((await page.goto("/warga/baru"))?.status()).toBe(403);
});

test("tab blok dan paginasi menyaring daftar", async ({ page, aturJam }) => {
  await aturJam(0);
  await masukKe(page, "sek", "/warga");
  await page.click("text=Blok A");
  await expect(page.locator("main")).toContainText("Menampilkan 1–20 dari 87 data di Blok A");
  await page.click("text=Berikutnya");
  await expect(page.locator("main")).toContainText("Menampilkan 21–40 dari 87 data di Blok A");
  expect((await barisTabel(page, "#tabel-warga"))[0][0]).toBe("21");
  await page.goto("/kk?blok=F");
  const kk = await barisTabel(page, "#tabel-kk");
  expect(kk.every((r) => r[1].startsWith("Blok F"))).toBe(true);
  await pilihCariTidakAda(page);
});

/** Kombobox KK: ketikan tanpa hasil tidak memilih apa pun. */
async function pilihCariTidakAda(page: Page): Promise<void> {
  await page.goto("/warga/baru");
  await page.fill("#f-kk", "tidak ada kk ini");
  await expect(page.locator("[role=option]")).toHaveCount(0);
  await pilihCari(page, "#f-kk", "Maya Lestari");
  await expect(page.locator("#f-kk")).toHaveValue("9900********1003 · Blok C No. 12 · Maya Lestari");
}
