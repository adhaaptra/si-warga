import type { PrismaClient } from "@/lib/prisma/client";
import { TENGGAT_PENGAJUAN_MS } from "@/lib/konstanta";
import { dariWib, tglKeDb } from "@/lib/waktu";
import penomoranRumah from "@/referensi/penomoran-rumah.json";

/** Bentuk keluaran buat() di referensi/seed-lama.js. Waktu berupa teks WIB. */
interface SeedLama {
  kartu_keluarga: { id_kk: number; no_kk: string; alamat: string; nomor_rumah: string; status_kk: string; dibuat_pada: string }[];
  warga: {
    id_warga: number; id_kk: number; nik: string | null; nama_lengkap: string; jenis_kelamin: string;
    tempat_lahir: string; tanggal_lahir: string; status_perkawinan: string; hubungan_keluarga: string;
    pekerjaan: string; no_hp: string; status_warga: string; dibuat_pada: string;
  }[];
  mutasi: {
    id_mutasi: number; id_warga: number; id_pencatat: number; id_verifikator: number | null; jenis_mutasi: string;
    tanggal_peristiwa: string; keterangan: string; status_verifikasi: string; catatan_verifikasi: string;
    dibuat_pada: string; diverifikasi_pada: string | null;
  }[];
  pengguna: {
    id_pengguna: number; id_warga: number; username: string; peran: string; status_akun: string;
    gagal_login: number; dikunci_sampai: null; dibuat_pada: string;
  }[];
  log_aktivitas: { id_log: number; id_pengguna: number; aksi: string; entitas: string; id_entitas: number; waktu: string }[];
}

// eslint-disable-next-line @typescript-eslint/no-require-imports -- berkas referensi berformat CommonJS
const seedLama = require("../referensi/seed-lama.js") as { buat(): SeedLama };

/** Disalin dari HASH_AWAL di referensi/app-lama.js. Kata sandi uji tercantum di PROMPT.md. */
export const HASH_AWAL: Readonly<Record<string, string>> = {
  "ketua.rt07": "$argon2id$v=19$m=19456,t=2,p=1$e9zkbY6fsIWpa5IoFH4vGg$JnJSnnn47spRfQRQdgz7n3H6uwwkbV9r1Wi5S/HlJKU",
  "sekretaris.rt07": "$argon2id$v=19$m=19456,t=2,p=1$K16KyHNktnDhzorl+7iSww$LxE1FN9sF7hCs8Xw6W9VTWC5a44R48326hWVKd9O2tU",
  "dimas.pratama": "$argon2id$v=19$m=19456,t=2,p=1$sT96pSzLhLiObTRiEqY+mw$wmBEnRTbJ9NffdTVzAdUmRqZIvmkh/TZ7myFaeq9/+o",
  "budi.santoso": "$argon2id$v=19$m=19456,t=2,p=1$k7XZuKXRAH6ckmsghovlPw$bX1TwdRfNMJd6g/qAVaJgcM1xylRFCeri8E032aIIUo",
};

const ID_DIMAS = 3;

/** Mengosongkan basis data lalu mengisinya dengan data dummy awal (bagian 4 PROMPT.md). */
export async function isiUlang(db: PrismaClient, waktu: Date): Promise<void> {
  const d = seedLama.buat();
  const rumah = new Map(penomoranRumah.map((r) => [r.id_kk, r]));
  const maya = d.warga.find((w) => w.nama_lengkap === "Maya Lestari");
  if (!maya) throw new Error("Maya Lestari tidak ada di seed-lama.js.");
  const diajukan = new Date(waktu.getTime() - 20 * 3600 * 1000);
  const idLogBaru = d.log_aktivitas.length + 1;

  await db.$transaction(
    async (tx) => {
      await tx.log_aktivitas.deleteMany();
      await tx.pengajuan_perbaikan.deleteMany();
      await tx.mutasi.deleteMany();
      await tx.pengguna.deleteMany();
      await tx.warga.deleteMany();
      await tx.kartu_keluarga.deleteMany();

      await tx.kartu_keluarga.createMany({
        data: d.kartu_keluarga.map((k) => {
          const r = rumah.get(k.id_kk);
          if (!r) throw new Error(`KK ${k.id_kk} tidak ada di penomoran-rumah.json.`);
          return { ...k, alamat: r.alamat_baru, nomor_rumah: r.nomor_baru, dibuat_pada: dariWib(k.dibuat_pada) };
        }),
      });
      await tx.warga.createMany({
        data: d.warga.map((w) => ({
          ...w,
          tanggal_lahir: tglKeDb(w.tanggal_lahir),
          pekerjaan: w.pekerjaan || null,
          no_hp: w.no_hp || null,
          dibuat_pada: dariWib(w.dibuat_pada),
        })),
      });
      await tx.pengguna.createMany({
        data: d.pengguna.map((u) => ({
          ...u,
          password_hash: HASH_AWAL[u.username],
          dibuat_pada: dariWib(u.dibuat_pada),
        })),
      });
      await tx.mutasi.createMany({
        data: d.mutasi.map((m) => ({
          ...m,
          tanggal_peristiwa: tglKeDb(m.tanggal_peristiwa),
          catatan_verifikasi: m.catatan_verifikasi || null,
          dibuat_pada: dariWib(m.dibuat_pada),
          diverifikasi_pada: m.diverifikasi_pada ? dariWib(m.diverifikasi_pada) : null,
        })),
      });

      // Yang dibuat dataBaru() di app-lama.js: satu pengajuan dari Dimas dan dua baris log.
      await tx.pengajuan_perbaikan.create({
        data: {
          id_pengajuan: 1,
          id_warga: maya.id_warga,
          id_pengaju: ID_DIMAS,
          kolom_data: "pekerjaan",
          nilai_lama: maya.pekerjaan,
          nilai_usulan: "Pedagang",
          alasan: "Ibu membuka warung di rumah sejak awal 2026.",
          status_pengajuan: "Diajukan",
          diajukan_pada: diajukan,
          tenggat_pada: new Date(diajukan.getTime() + TENGGAT_PENGAJUAN_MS),
        },
      });
      await tx.log_aktivitas.createMany({
        data: [
          ...d.log_aktivitas.map((l) => ({ ...l, waktu: dariWib(l.waktu) })),
          {
            id_log: idLogBaru, id_pengguna: ID_DIMAS, aksi: "Login", entitas: "PENGGUNA", id_entitas: ID_DIMAS,
            waktu: new Date(diajukan.getTime() - 2 * 60 * 1000),
          },
          {
            id_log: idLogBaru + 1, id_pengguna: ID_DIMAS, aksi: "Tambah", entitas: "PENGAJUAN_PERBAIKAN", id_entitas: 1,
            waktu: diajukan,
          },
        ],
      });
    },
    { timeout: 30_000 },
  );
}
