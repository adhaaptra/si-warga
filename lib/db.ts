import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, type Prisma } from "@/lib/prisma/client";

const pakaiSqlite = process.env.DATABASE_URL?.startsWith("file:") ?? true;

function buatClient(): PrismaClient {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL belum diatur. Salin .env.example menjadi .env.");
  const adapter = pakaiSqlite
    ? new PrismaBetterSqlite3({ url })
    : new PrismaPg({ connectionString: url });
  return new PrismaClient({ adapter });
}

// Mode dev memuat ulang modul setiap kali kode berubah; satu client dipakai ulang.
const simpanan = globalThis as unknown as { siwargaDb?: PrismaClient };

export const db = simpanan.siwargaDb ?? buatClient();
if (process.env.NODE_ENV !== "production") simpanan.siwargaDb = db;

export type Tx = Prisma.TransactionClient;

/** Nomor kunci bebas, asalkan sama untuk semua pengambilan ID. */
const KUNCI_ID = 704;

const KOLOM_ID = {
  kartu_keluarga: "id_kk",
  warga: "id_warga",
  mutasi: "id_mutasi",
  pengajuan_perbaikan: "id_pengajuan",
  pengguna: "id_pengguna",
  log_aktivitas: "id_log",
} as const;

/** ID berikutnya (max + 1), seperti idBaru() di prototipe lama. Panggil di dalam transaksi. */
export async function idBaru(tx: Tx, tabel: keyof typeof KOLOM_ID): Promise<number> {
  // SQLite menjalankan transaksi satu per satu. Di PostgreSQL transaksi bisa bersamaan, jadi pengambilan
  // ID diantrekan dengan satu kunci yang lepas sendiri saat transaksi selesai.
  if (!pakaiSqlite) await tx.$executeRawUnsafe(`SELECT pg_advisory_xact_lock(${KUNCI_ID})`);
  // Nama tabel dan kolom berasal dari konstanta di atas, bukan dari masukan pengguna.
  const [baris] = await tx.$queryRawUnsafe<{ maks: number | bigint | null }[]>(
    `SELECT MAX(${KOLOM_ID[tabel]}) AS maks FROM ${tabel}`,
  );
  return Number(baris.maks ?? 0) + 1;
}
