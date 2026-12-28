// npm run test:e2e               satu putaran resmi: semua kasus, dicatat di hasil-uji/putaran-N/
// npm run test:e2e -- -g TC-06   kasus tertentu selama pengembangan, tidak dicatat
import { spawn } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const JUMLAH_SERVER = 4; // sama dengan tests/e2e/server.ts
const WAKTU_UJI = Date.parse("2026-12-28T09:12:00+07:00");

const env = {
  ...process.env,
  SIWARGA_MODE_UJI: "1",
  SIWARGA_DEMO: "1",
  SESI_RAHASIA: "kunci-khusus-uji-otomatis-bukan-untuk-dipakai",
  DATABASE_URL: "file:./.uji/templat.db",
  PRISMA_HIDE_UPDATE_MESSAGE: "1",
  // Profil peramban sementara ditaruh di folder proyek, supaya uji tidak bergantung pada sisa ruang drive sistem.
  TEMP: resolve(".uji/tmp"),
  TMP: resolve(".uji/tmp"),
};

function jalankan(berkas, argumen, { senyap = false, tambahan = {} } = {}) {
  return new Promise((selesai, gagal) => {
    const proses = spawn(process.execPath, [berkas, ...argumen], { env: { ...env, ...tambahan }, stdio: senyap ? "pipe" : "inherit" });
    let keluaran = "";
    proses.stdout?.on("data", (d) => (keluaran += d));
    proses.stderr?.on("data", (d) => (keluaran += d));
    proses.on("error", gagal);
    proses.on("close", (kode) => {
      if (kode && senyap) process.stderr.write(keluaran);
      selesai(kode ?? 1);
    });
  });
}

async function siapkanTemplat() {
  const kode = await jalankan("node_modules/prisma/build/index.js", ["db", "push"], { senyap: true });
  if (kode) return kode;
  const geser = String(WAKTU_UJI - Date.now());
  return jalankan("node_modules/tsx/dist/cli.mjs", ["prisma/seed.ts", geser], { senyap: true });
}

mkdirSync(".uji/tmp", { recursive: true });
const [kodeBangun, kodeTemplat] = await Promise.all([
  jalankan("node_modules/next/dist/bin/next", ["build"], { senyap: true }),
  siapkanTemplat(),
]);
if (kodeBangun || kodeTemplat) process.exit(1);
for (let i = 0; i < JUMLAH_SERVER; i++) copyFileSync(".uji/templat.db", `.uji/uji-${i}.db`);


const PLAYWRIGHT = "node_modules/@playwright/test/cli.js";
const saringan = process.argv.slice(2);
if (saringan.length) process.exit(await jalankan(PLAYWRIGHT, ["test", ...saringan]));

// ---------- putaran resmi ----------
const FOLDER = "hasil-uji";
const SEMUA_ID = Array.from({ length: 35 }, (_, i) => `TC-${String(i + 1).padStart(2, "0")}`);

/** Meratakan laporan JSON Playwright menjadi satu baris per uji. */
function bacaLaporan(berkas) {
  if (!existsSync(berkas)) return [];
  const ratakan = (suite) => [...(suite.specs ?? []), ...(suite.suites ?? []).flatMap(ratakan)];
  return JSON.parse(readFileSync(berkas, "utf8")).suites.flatMap(ratakan).map(({ title, tests: [uji] }) => {
    const hasil = uji.results.at(-1);
    const catatan = Object.fromEntries(
      [...uji.annotations, ...(hasil?.annotations ?? [])].map((a) => [a.type, a.description]),
    );
    const galat = hasil?.error?.message?.replace(/\u001b\[[0-9;]*m/g, "").split("\n")[0];
    return {
      id: catatan.id,
      judul: title,
      kebutuhan: catatan.kebutuhan,
      jenis: catatan.jenis,
      skenario: catatan.skenario,
      harapan: catatan.harapan,
      aktual: catatan.aktual ?? galat ?? "Tidak selesai dijalankan",
      status: hasil?.status === "passed" ? "Lulus" : "Gagal",
      durasi_ms: hasil?.duration ?? 0,
      lampiran: (hasil?.attachments ?? []).filter((l) => l.path && l.name.startsWith("TC-")),
    };
  });
}

const sel = (teks) => String(teks ?? "").replaceAll("|", "\\|").replaceAll("\n", " ");
const baris = (...kolom) => `| ${kolom.map(sel).join(" | ")} |`;
const wib = (iso) =>
  new Date(iso).toLocaleString("id-ID", { timeZone: "Asia/Jakarta", dateStyle: "long", timeStyle: "short" });

/** Disusun ulang dari semua hasil.json, supaya putaran yang gagal selalu ikut tercantum. */
function tulisRingkasan() {
  const putaran = readdirSync(FOLDER)
    .filter((n) => /^putaran-\d+$/.test(n))
    .map((n) => JSON.parse(readFileSync(join(FOLDER, n, "hasil.json"), "utf8")))
    .sort((a, b) => a.putaran - b.putaran);
  const akhir = putaran.at(-1);
  const statusDi = (p, id) => p.hasil.find((h) => h.id === id)?.status ?? "-";
  writeFileSync(
    join(FOLDER, "RINGKASAN.md"),
    [
      "# Ringkasan pengujian SI Warga",
      "",
      "Berkas ini dibuat otomatis oleh `npm run test:e2e`. Jangan diedit manual.",
      "",
      "Setiap kasus dimulai dari data awal yang bersih, dengan jam aplikasi diatur ke 28 Desember 2026 pukul 09.12 WIB.",
      "",
      "## Putaran",
      "",
      baris("Putaran", "Dijalankan", "Lulus", "Gagal", "Durasi", "Peramban"),
      "|---|---|---|---|---|---|",
      ...putaran.map((p) =>
        baris(p.putaran, wib(p.dijalankan), `${p.lulus} dari ${p.jumlah}`, p.gagal, `${p.durasi_detik} detik`, p.peramban),
      ),
      "",
      "## Hasil per kasus",
      "",
      baris("Kode", "Kebutuhan", "Jenis", "Skenario", ...putaran.map((p) => `Putaran ${p.putaran}`)),
      `|${"---|".repeat(4 + putaran.length)}`,
      ...akhir.hasil.map((h) => baris(h.id, h.kebutuhan, h.jenis, h.skenario, ...putaran.map((p) => statusDi(p, h.id)))),
      "",
      `## Rincian putaran ${akhir.putaran}`,
      "",
      baris("Kode", "Hasil yang diharapkan", "Hasil aktual", "Status", "Durasi"),
      "|---|---|---|---|---|",
      ...akhir.hasil.map((h) => baris(h.id, h.harapan, h.aktual, h.status, `${(h.durasi_ms / 1000).toFixed(1)} detik`)),
      "",
    ].join("\n"),
  );
}

const mulai = new Date();
// TC-29 mengukur waktu, jadi dijalankan sendirian setelah kasus lain selesai.
const BAGIAN = [["--grep-invert", "TC-29"], ["--grep", "TC-29"]];
const uji = [];
for (const [i, pilih] of BAGIAN.entries()) {
  const laporan = resolve(`.uji/laporan-${mulai.getTime()}-${i}.json`);
  await jalankan(PLAYWRIGHT, ["test", ...pilih, `--output=test-results/bagian-${i}`], {
    tambahan: { SIWARGA_LAPORAN: laporan },
  });
  uji.push(...bacaLaporan(laporan));
}

mkdirSync(FOLDER, { recursive: true });
const nomor = 1 + Math.max(0, ...readdirSync(FOLDER).map((n) => Number(/^putaran-(\d+)$/.exec(n)?.[1] ?? 0)));
const tujuan = join(FOLDER, `putaran-${nomor}`);
mkdirSync(tujuan);
const hasil = SEMUA_ID.map((id) => {
  const u = uji.find((x) => x.id === id);
  if (!u) return { id, aktual: "Tidak dijalankan", status: "Gagal", durasi_ms: 0 };
  for (const l of u.lampiran) copyFileSync(l.path, join(tujuan, l.name));
  const { kebutuhan, jenis, skenario, harapan, aktual, status, durasi_ms } = u;
  return { id, kebutuhan, jenis, skenario, harapan, aktual, status, durasi_ms };
});
const tambahan = uji.filter((u) => !u.id);
const lulus = hasil.filter((h) => h.status === "Lulus").length;
const { version } = JSON.parse(readFileSync("node_modules/@playwright/test/package.json", "utf8"));
writeFileSync(
  join(tujuan, "hasil.json"),
  JSON.stringify(
    {
      putaran: nomor,
      dijalankan: mulai.toISOString(),
      durasi_detik: Math.round((Date.now() - mulai) / 1000),
      peramban: `Chromium (Playwright ${version})`,
      node: process.version,
      jumlah: hasil.length,
      lulus,
      gagal: hasil.length - lulus,
      uji_tambahan: {
        jumlah: tambahan.length,
        gagal: tambahan.filter((u) => u.status === "Gagal").map((u) => `${u.judul}: ${u.aktual}`),
      },
      hasil,
    },
    null,
    2,
  ) + "\n",
);
tulisRingkasan();
process.stdout.write(`\nPutaran ${nomor}: ${lulus} dari ${hasil.length} kasus lulus. Lihat ${FOLDER}/RINGKASAN.md.\n`);
process.exit(uji.every((u) => u.status === "Lulus") && lulus === hasil.length ? 0 : 1);
