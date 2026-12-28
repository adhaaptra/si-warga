"use server";

import { verify } from "@node-rs/argon2";
import { cookies, headers } from "next/headers";
import { forbidden, redirect } from "next/navigation";
import { z } from "zod";
import { beranda } from "@/lib/akses";
import { hapusCari } from "@/lib/cari";
import { db, type Tx } from "@/lib/db";
import { HASH_AWAL, isiUlang } from "@/lib/isi-ulang";
import { LAMA_KUNCI_MS, MAKS_GAGAL_LOGIN, type HasilAksi, type Peran } from "@/lib/konstanta";
import { catatLog } from "@/lib/log";
import { buatToken, COOKIE_SESI, opsiCookieSesi, sidikSandi } from "@/lib/sesi";
import { jamWib, sekarang } from "@/lib/waktu";

const PESAN_UMUM = "Nama pengguna atau kata sandi salah.";

const skemaMasuk = z.object({
  username: z.string().trim().toLowerCase(),
  sandi: z.string(),
});

const pesanTerkunci = (sampai: Date) =>
  `Login untuk akun ini dikunci sementara karena 5 kali gagal. Coba lagi setelah pukul ${jamWib(sampai)}.`;

/** Mencatat hasil satu percobaan masuk. Mengembalikan pesan galat, atau null bila berhasil. */
async function catatPercobaan(tx: Tx, id_pengguna: number, benar: boolean, waktu: Date): Promise<string | null> {
  // Dibaca ulang di dalam transaksi: percobaan lain yang bersamaan bisa saja baru mengunci akun ini.
  const akun = await tx.pengguna.findUniqueOrThrow({ where: { id_pengguna } });
  if (akun.dikunci_sampai && waktu < akun.dikunci_sampai) return pesanTerkunci(akun.dikunci_sampai);

  if (!benar) {
    const { gagal_login } = await tx.pengguna.update({
      where: { id_pengguna },
      data: { gagal_login: { increment: 1 } },
    });
    if (gagal_login < MAKS_GAGAL_LOGIN) return PESAN_UMUM;
    const sampai = new Date(waktu.getTime() + LAMA_KUNCI_MS);
    await tx.pengguna.update({ where: { id_pengguna }, data: { gagal_login: 0, dikunci_sampai: sampai } });
    return `Login dikunci selama 15 menit karena 5 kali gagal. Coba lagi setelah pukul ${jamWib(sampai)}.`;
  }

  if (akun.status_akun !== "Aktif") return "Akun ini tidak aktif. Hubungi Ketua RT.";
  // Syarat kunci diulang di perintah tulisnya, supaya percobaan paralel tidak bisa membuka akun
  // yang baru saja terkunci (di PostgreSQL transaksi bisa berjalan bersamaan).
  const { count } = await tx.pengguna.updateMany({
    where: { id_pengguna, OR: [{ dikunci_sampai: null }, { dikunci_sampai: { lte: waktu } }] },
    data: { gagal_login: 0, dikunci_sampai: null },
  });
  if (count === 0) return PESAN_UMUM;
  await catatLog(tx, { id_pengguna, aksi: "Login", entitas: "PENGGUNA", id_entitas: id_pengguna, waktu });
  return null;
}

export async function masuk(_sebelumnya: HasilAksi, form: FormData): Promise<HasilAksi> {
  const isian = skemaMasuk.safeParse({ username: form.get("username"), sandi: form.get("sandi") });
  if (!isian.success) return { pesan: PESAN_UMUM };
  const { username, sandi } = isian.data;
  const gagal = (pesan: string): HasilAksi => ({ pesan, nilai: { username } });

  const waktu = await sekarang();
  const akun = await db.pengguna.findUnique({ where: { username } });
  if (!akun) {
    // Hash tiruan, supaya waktu jawab tidak membocorkan nama pengguna yang terdaftar.
    await verify(HASH_AWAL["budi.santoso"], sandi);
    return gagal(PESAN_UMUM);
  }
  if (akun.dikunci_sampai && waktu < akun.dikunci_sampai) return gagal(pesanTerkunci(akun.dikunci_sampai));

  const benar = await verify(akun.password_hash, sandi);
  const galat = await db.$transaction((tx) => catatPercobaan(tx, akun.id_pengguna, benar, waktu));
  if (galat) return gagal(galat);

  const token = await buatToken({
    id_pengguna: akun.id_pengguna,
    aktif_pada: waktu.getTime(),
    sidik: sidikSandi(akun.password_hash),
  });
  (await cookies()).set(COOKIE_SESI, token, opsiCookieSesi(await headers()));
  await hapusCari();
  redirect(beranda(akun.peran as Peran));
}

export async function keluar(): Promise<void> {
  (await cookies()).delete(COOKIE_SESI);
  await hapusCari();
  redirect("/masuk?sebab=keluar");
}

/** Tombol "Kembalikan data dummy awal". Hanya untuk demo. */
export async function kembalikanData(): Promise<void> {
  if (process.env.SIWARGA_DEMO !== "1") forbidden();
  await isiUlang(db, await sekarang());
  (await cookies()).delete(COOKIE_SESI);
  redirect("/masuk?sebab=reset");
}
