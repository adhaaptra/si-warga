import { buka, foto, keluar, masuk, pesan, teks, uji } from "./alat";

const PESAN_UMUM = "Nama pengguna atau kata sandi salah.";

uji(
  "TC-01", "FR-01", "Normal",
  "Sekretaris RT masuk dengan nama pengguna dan kata sandi yang benar",
  "Dasbor terbuka dengan menu Sekretaris RT dan login tercatat di log",
  async ({ page, db }) => {
    await buka(page);
    await masuk(page, "sek");
    const judul = await teks(page, "h1");
    const menu = await page.locator("nav a:visible").allInnerTexts();
    const log = await db.log_aktivitas.findFirstOrThrow({ orderBy: { id_log: "desc" } });
    return {
      aktual: `Halaman "${judul}" terbuka; menu: ${menu.join(", ")}; log terakhir: ${log.aksi} oleh id_pengguna ${log.id_pengguna}`,
      lulus:
        judul === "Dasbor" &&
        menu.join() === "Dasbor,Data KK,Data Warga,Mutasi,Pengajuan Perbaikan,Laporan" &&
        log.aksi === "Login" &&
        log.id_pengguna === 2,
    };
  },
);

uji(
  "TC-02", "FR-01", "Input tidak valid",
  "Masuk dengan kata sandi salah",
  "Akses ditolak dengan pesan umum yang tidak menyebut kolom yang keliru",
  async ({ page }) => {
    await buka(page);
    await masuk(page, "sek", "salah123");
    const sandiSalah = await pesan(page);
    await masuk(page, ["tidak.ada", "Sekretaris#2026"]);
    const namaSalah = await pesan(page);
    const tetapDiMasuk = await page.locator("#f-user").isVisible();
    return {
      aktual: `Sandi salah: "${sandiSalah}"; nama pengguna tidak terdaftar: "${namaSalah}"; ${tetapDiMasuk ? "tetap di halaman login" : "keluar dari halaman login"}`,
      lulus: sandiSalah === PESAN_UMUM && namaSalah === PESAN_UMUM && tetapDiMasuk,
    };
  },
);

uji(
  "TC-28", "NFR-01", "Hak akses",
  "Membuka setiap halaman di luar menu peran lewat URL langsung (21 kombinasi) dan membuka 12 halaman tanpa login",
  "Semua percobaan lintas peran ditolak; tanpa login selalu diarahkan ke halaman login",
  async ({ page }) => {
    const semua = [
      "dasbor", "kk", "warga", "mutasi", "verifikasi", "pengajuan",
      "laporan", "akun", "log", "kk-saya", "ajukan", "status-pengajuan",
    ];
    const izin = {
      ketua: ["dasbor", "warga", "verifikasi", "laporan", "akun", "log"],
      sek: ["dasbor", "kk", "warga", "mutasi", "pengajuan", "laporan"],
      dimas: ["kk-saya", "ajukan", "status-pengajuan"],
    } as const;

    let tanpaLogin = 0;
    for (const r of semua) {
      await page.goto(`/${r}`);
      if (new URL(page.url()).pathname === "/masuk" && (await page.locator("#f-user").isVisible())) tanpaLogin++;
    }

    let coba = 0, tolak = 0, bolehOk = 0, bolehN = 0;
    for (const akun of ["ketua", "sek", "dimas"] as const) {
      await buka(page);
      await masuk(page, akun);
      await page.waitForSelector("h1");
      for (const r of semua) {
        const status = (await page.goto(`/${r}`))?.status();
        const ditolak = (await page.locator("#akses-ditolak").isVisible()) && status === 403;
        if (akun === "dimas" && r === "verifikasi") await foto(page, "TC-28-akses-ditolak");
        if ((izin[akun] as readonly string[]).includes(r)) {
          bolehN++;
          if (!ditolak && status === 200) bolehOk++;
        } else {
          coba++;
          if (ditolak) tolak++;
        }
      }
      await keluar(page);
    }
    return {
      aktual: `${tolak} dari ${coba} percobaan lintas peran ditolak; ${bolehOk} dari ${bolehN} halaman sesuai peran tetap terbuka; ${tanpaLogin} dari 12 halaman tanpa login diarahkan ke login`,
      lulus: tolak === coba && coba === 21 && bolehOk === bolehN && tanpaLogin === 12,
    };
  },
);

uji(
  "TC-31", "NFR-03", "Keamanan",
  "Lima kali login gagal untuk sekretaris.rt07, mencoba kata sandi benar 14 menit kemudian, lalu mencoba lagi setelah 15 menit",
  "Login dikunci 15 menit; kata sandi benar ditolak selama terkunci dan diterima setelah masa kunci berakhir",
  async ({ page, aturJam }) => {
    await buka(page);
    for (let i = 0; i < 5; i++) await masuk(page, "sek", `salah${i}`);
    const kelima = await pesan(page);
    await aturJam(14);
    await masuk(page, "sek");
    const menit14 = await pesan(page);
    await aturJam(15.2);
    await masuk(page, "sek");
    const judul = await teks(page, "h1");
    return {
      aktual: `Percobaan ke-5: "${kelima}"; menit ke-14 dengan sandi benar: "${menit14}"; setelah 15 menit: halaman "${judul}" terbuka`,
      lulus:
        /^Login dikunci selama 15 menit karena 5 kali gagal\. Coba lagi setelah pukul 09:27\.$/.test(kelima) &&
        menit14.startsWith("Login untuk akun ini dikunci") &&
        judul === "Dasbor",
    };
  },
);

uji(
  "TC-32", "NFR-03", "Keamanan",
  "Ketua RT masuk dan diam 29 menit, lalu mengklik halaman dan diam 31 menit",
  "Sesi masih berlaku pada menit ke-29 dan berakhir setelah 30 menit tidak aktif",
  async ({ page, aturJam }) => {
    await page.clock.install();
    await buka(page);
    await masuk(page, "ketua");
    await page.waitForSelector("h1");
    await aturJam(29);
    await page.clock.fastForward("29:00");
    const [perpanjang] = await Promise.all([
      page.waitForResponse((r) => new URL(r.url()).pathname === "/sesi" && r.request().method() === "POST"),
      page.click("h1"),
    ]);
    const masih = perpanjang.ok() && !(await page.locator("#f-user").isVisible());
    await aturJam(60);
    await page.clock.fastForward("31:00");
    await page.waitForSelector("#f-user", { timeout: 10_000 });
    const p = await pesan(page);
    return {
      aktual: `Menit ke-29: ${masih ? "sesi masih aktif" : "sudah keluar"}; setelah 31 menit tanpa aktivitas: "${p}"`,
      lulus: masih && p === "Sesi berakhir karena tidak aktif selama 30 menit. Silakan masuk kembali.",
    };
  },
);
