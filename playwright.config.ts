import { defineConfig } from "@playwright/test";
import { JUMLAH_SERVER, PORT_AWAL } from "./tests/e2e/server";

// Dijalankan lewat `npm run test:e2e` (scripts/uji.mjs), yang membangun aplikasi dan basis data templat lebih dulu.
export default defineConfig({
  testDir: "tests/e2e",
  outputDir: "test-results",
  fullyParallel: true,
  workers: JUMLAH_SERVER,
  timeout: 60_000,
  // SIWARGA_LAPORAN diisi scripts/uji.mjs pada putaran resmi; isinya diolah menjadi hasil-uji/.
  reporter: process.env.SIWARGA_LAPORAN
    ? [["list"], ["json", { outputFile: process.env.SIWARGA_LAPORAN }]]
    : "list",
  use: {
    viewport: { width: 1366, height: 860 },
    locale: "id-ID",
    timezoneId: "Asia/Jakarta",
    acceptDownloads: true,
    actionTimeout: 10_000,
  },
  // Tiap pekerja punya server dan basis datanya sendiri, sehingga kasus bisa berjalan bersamaan.
  webServer: Array.from({ length: JUMLAH_SERVER }, (_, i) => ({
    command: `node node_modules/next/dist/bin/next start -p ${PORT_AWAL + i}`,
    url: `http://localhost:${PORT_AWAL + i}/masuk`,
    env: { DATABASE_URL: `file:./.uji/uji-${i}.db` },
    reuseExistingServer: false,
    stderr: "pipe" as const,
  })),
});
