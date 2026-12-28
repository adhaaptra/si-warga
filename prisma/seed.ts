import { db } from "@/lib/db";
import { isiUlang } from "@/lib/isi-ulang";
import { jam } from "@/lib/waktu";

async function utama(): Promise<void> {
  // Argumen geser (milidetik) hanya berlaku di mode uji; lihat scripts/uji.mjs.
  await isiUlang(db, jam(process.argv[2]));
  const [kk, warga, mutasi, pengajuan, pengguna, log] = await Promise.all([
    db.kartu_keluarga.count(),
    db.warga.count(),
    db.mutasi.count(),
    db.pengajuan_perbaikan.count(),
    db.pengguna.count(),
    db.log_aktivitas.count(),
  ]);
  process.stdout.write(
    `Data dummy awal terisi: ${kk} KK, ${warga} warga, ${mutasi} mutasi, ${pengajuan} pengajuan, ${pengguna} pengguna, ${log} log.\n`,
  );
}

utama()
  .catch((galat: unknown) => {
    process.stderr.write(`Gagal mengisi basis data: ${galat instanceof Error ? galat.message : String(galat)}\n`);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
