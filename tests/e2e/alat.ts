import path from "node:path";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { expect, test as dasar, type Page, type PlaywrightTestOptions } from "@playwright/test";
import Database from "better-sqlite3";
import { PrismaClient } from "../../lib/prisma/client";
import { PORT_AWAL } from "./server";

/** Setiap kasus dimulai pada waktu ini, kapan pun uji dijalankan. */
export const WAKTU_UJI = Date.parse("2026-12-28T09:12:00+07:00");

export const AKUN = {
  ketua: ["ketua.rt07", "Ketua#2026"],
  sek: ["sekretaris.rt07", "Sekretaris#2026"],
  dimas: ["dimas.pratama", "Warga#2026"],
  budi: ["budi.santoso", "Warga#2026"],
} as const;

// Induk lebih dulu; penghapusan memakai urutan sebaliknya.
const TABEL = ["kartu_keluarga", "warga", "pengguna", "mutasi", "pengajuan_perbaikan", "log_aktivitas"];

/** Mengembalikan isi basis data uji ke templat. Berkasnya sedang dibuka server, jadi yang disalin barisnya. */
function salinTemplat(berkas: string): void {
  const sqlite = new Database(berkas, { timeout: 5000 });
  try {
    sqlite.prepare("ATTACH ? AS templat").run(path.resolve(".uji/templat.db"));
    sqlite
      .transaction(() => {
        for (const t of [...TABEL].reverse()) sqlite.exec(`DELETE FROM main.${t}`);
        for (const t of TABEL) sqlite.exec(`INSERT INTO main.${t} SELECT * FROM templat.${t}`);
      })
      .immediate();
  } finally {
    sqlite.close();
  }
}

interface AlatUji {
  bersih: void;
  /** Memajukan jam server menjadi sekian menit setelah WAKTU_UJI. */
  aturJam: (menit: number) => Promise<void>;
}

export const test = dasar.extend<AlatUji, { db: PrismaClient }>({
  db: [
    async ({}, pakai, info) => {
      const db = new PrismaClient({
        adapter: new PrismaBetterSqlite3({ url: `file:./.uji/uji-${info.parallelIndex}.db` }),
      });
      await pakai(db);
      await db.$disconnect();
    },
    { scope: "worker" },
  ],
  baseURL: async ({}, pakai, info) => {
    await pakai(`http://localhost:${PORT_AWAL + info.parallelIndex}`);
  },
  bersih: [
    async ({}, pakai, info) => {
      salinTemplat(path.resolve(`.uji/uji-${info.parallelIndex}.db`));
      await pakai();
    },
    { auto: true },
  ],
  aturJam: async ({ context, baseURL }, pakai) => {
    await pakai(async (menit) => {
      const geser = WAKTU_UJI + menit * 60_000 - Date.now();
      await context.addCookies([{ name: "siwarga_uji_geser", value: String(geser), url: baseURL }]);
    });
  },
});

export { expect };

interface BahanUji {
  page: Page;
  db: PrismaClient;
  aturJam: (menit: number) => Promise<void>;
}

/** Satu kasus uji dari referensi/uji-lama.js, dengan ID, kebutuhan, skenario, dan harapan yang sama. */
export function uji(
  id: string,
  kebutuhan: string,
  jenis: string,
  skenario: string,
  harapan: string,
  langkah: (bahan: BahanUji) => Promise<{ aktual: string; lulus: boolean }>,
  opsi: Partial<PlaywrightTestOptions> = {},
): void {
  test.describe(() => {
    test.use(opsi);
    test(
      `${id} ${skenario}`,
      {
        annotation: [
          { type: "id", description: id },
          { type: "kebutuhan", description: kebutuhan },
          { type: "jenis", description: jenis },
          { type: "skenario", description: skenario },
          { type: "harapan", description: harapan },
        ],
      },
      async ({ page, db, aturJam }, info) => {
        await aturJam(0);
        const { aktual, lulus } = await langkah({ page, db, aturJam }).catch((galat: unknown) => ({
          aktual: `Galat skrip uji: ${galat instanceof Error ? galat.message.split("\n")[0] : String(galat)}`,
          lulus: false,
        }));
        info.annotations.push({ type: "aktual", description: aktual });
        await foto(page, id);
        expect(lulus, aktual).toBe(true);
      },
    );
  });
}

/** Menyimpan tangkapan layar sebagai bukti; pada putaran resmi ikut disalin ke hasil-uji/. */
export async function foto(page: Page, nama: string): Promise<void> {
  const berkas = test.info().outputPath(`${nama}.png`);
  await page.screenshot({ path: berkas });
  await test.info().attach(`${nama}.png`, { path: berkas });
}

export async function buka(page: Page): Promise<void> {
  await page.goto("/masuk");
  await page.waitForSelector("#f-user");
}

/** Mengisi formulir masuk dan menunggu jawabannya, berhasil maupun gagal. */
export async function masuk(
  page: Page,
  akun: keyof typeof AKUN | readonly [string, string],
  sandi?: string,
): Promise<void> {
  const [nama, sandiAsli] = typeof akun === "string" ? AKUN[akun] : akun;
  await page.fill("#f-user", nama);
  await page.fill("#f-pass", sandi ?? sandiAsli);
  await Promise.all([
    page.waitForResponse((r) => r.request().method() === "POST" && new URL(r.url()).pathname === "/masuk"),
    page.click("#b-masuk"),
  ]);
  await page.waitForFunction(() => {
    const b = document.querySelector<HTMLButtonElement>("#b-masuk");
    return !b || (!b.disabled && b.textContent === "Masuk");
  });
}

export async function keluar(page: Page): Promise<void> {
  await page.click("[data-act=keluar]:visible");
  await page.waitForSelector("#f-user");
}

export const teks = (page: Page, pemilih: string): Promise<string> => page.locator(pemilih).first().innerText();
export const pesan = (page: Page): Promise<string> => teks(page, ".pesan");

/** Masuk lalu membuka satu halaman lewat URL. */
export async function masukKe(page: Page, akun: keyof typeof AKUN, jalur: string): Promise<void> {
  await buka(page);
  await masuk(page, akun);
  await page.waitForSelector("h1");
  await page.goto(jalur);
}

/** Isi sel tabel. textContent, karena innerText ikut mengubah cap status menjadi kapital. */
export const barisTabel = (page: Page, pemilih: string): Promise<string[][]> =>
  page
    .locator(`${pemilih} tbody tr`)
    .evaluateAll((baris) =>
      baris.map((b) => [...(b as HTMLTableRowElement).cells].map((sel) => sel.textContent?.trim() ?? "")),
    );

/** Mengetik di kotak pilihan yang bisa dicari, lalu memilih hasil pertama. */
export async function pilihCari(page: Page, pemilih: string, kata: string): Promise<void> {
  await page.fill(pemilih, kata);
  await page.locator("[role=option]", { hasText: kata }).first().click();
}

export interface IsianUjiWarga {
  nama?: string; nik?: string; kk?: string; jk?: string; tempat?: string;
  lahir?: string; kawin?: string; hub?: string; kerja?: string;
}

export async function isiWarga(page: Page, o: IsianUjiWarga): Promise<void> {
  await page.fill("#f-nama", o.nama ?? "");
  await page.fill("#f-nik", o.nik ?? "");
  if (o.kk) await pilihCari(page, "#f-kk", o.kk);
  if (o.jk) await page.check(`#f-jk-${o.jk}`, { force: true });
  await page.fill("#f-tempat", o.tempat ?? "");
  if (o.lahir) await page.fill("#f-lahir", o.lahir);
  if (o.kawin) await page.selectOption("#f-kawin", o.kawin);
  if (o.hub) await page.selectOption("#f-hub", o.hub);
  if (o.kerja) await page.fill("#f-kerja", o.kerja);
}

/** Mencari di Data Warga dan menunggu hasilnya. */
export async function cariWarga(page: Page, q: string, status = "", jk = ""): Promise<string[][]> {
  const tunggu = (nama: string, nilai: string) =>
    page.waitForFunction(
      ([n, v]) => (new URLSearchParams(location.search).get(n) ?? "") === v,
      [nama, nilai] as const,
    );
  for (const [pemilih, nama, nilai] of [["#f-st", "st", status], ["#f-jkf", "jk", jk]] as const) {
    if ((await page.locator(pemilih).inputValue()) === nilai) continue;
    await page.selectOption(pemilih, nilai);
    await tunggu(nama, nilai);
  }
  await page.fill("#q-warga", q);
  await page.click("text=Cari");
  await page.waitForFunction((v) => document.querySelector("#q-warga")?.getAttribute("value") === v, q);
  return barisTabel(page, "#tabel-warga");
}
