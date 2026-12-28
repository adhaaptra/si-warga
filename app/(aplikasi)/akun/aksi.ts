"use server";

import { hash } from "@node-rs/argon2";
import { redirect } from "next/navigation";
import { wajibPeran } from "@/lib/akses";
import { db, idBaru } from "@/lib/db";
import { tglWib } from "@/lib/format";
import { setKilat } from "@/lib/kilat";
import { STATUS_AKUN, type HasilAksi } from "@/lib/konstanta";
import { catatLog } from "@/lib/log";
import { periksaAkun, skemaSandi } from "@/lib/validasi/akun";
import { bacaForm, ditolak } from "@/lib/validasi/umum";
import { sekarang } from "@/lib/waktu";

/** Argon2id (bawaan pustaka) dengan parameter NFR-03. */
const hashSandi = (sandi: string) => hash(sandi, { memoryCost: 19456, timeCost: 2, parallelism: 1 });

/** Kata sandi tidak dipangkas: spasi di ujungnya adalah bagian dari kata sandi. */
function bacaSandi(form: FormData): string {
  const sandi = form.get("sandi");
  return typeof sandi === "string" ? sandi : "";
}

export async function tambahAkun(_sebelumnya: HasilAksi, form: FormData): Promise<HasilAksi> {
  const { id_pengguna: pelaku } = await wajibPeran(["Ketua RT"]);
  const asli = bacaForm(form, ["id_warga", "username", "peran"]);
  const isian = { ...asli, username: asli.username.toLowerCase(), sandi: bacaSandi(form) };
  const waktu = await sekarang();

  const galat = await db.$transaction(async (tx) => {
    const { galat, data } = await periksaAkun(tx, isian, tglWib(waktu));
    if (galat) return galat;
    const id_pengguna = await idBaru(tx, "pengguna");
    await tx.pengguna.create({
      data: {
        ...data, id_pengguna, password_hash: await hashSandi(isian.sandi),
        status_akun: "Aktif", gagal_login: 0, dibuat_pada: waktu,
      },
    });
    await catatLog(tx, { id_pengguna: pelaku, aksi: "Tambah", entitas: "PENGGUNA", id_entitas: id_pengguna, waktu });
    return null;
  });
  if (galat) return ditolak(galat);
  await setKilat(`Akun ${isian.username} dibuat.`);
  redirect("/akun");
}

export async function ubahStatusAkun(id_pengguna: number, statusBaru: string): Promise<void> {
  const { id_pengguna: pelaku } = await wajibPeran(["Ketua RT"]);
  const status_akun = STATUS_AKUN.find((s) => s === statusBaru);
  const waktu = await sekarang();
  if (status_akun && id_pengguna !== pelaku) {
    const username = await db.$transaction(async (tx) => {
      const { count } = await tx.pengguna.updateMany({
        where: { id_pengguna, status_akun: { not: status_akun } },
        data: { status_akun },
      });
      if (!count) return null;
      await catatLog(tx, { id_pengguna: pelaku, aksi: "Ubah", entitas: "PENGGUNA", id_entitas: id_pengguna, waktu });
      return (await tx.pengguna.findUniqueOrThrow({ where: { id_pengguna } })).username;
    });
    if (username) await setKilat(`Akun ${username} sekarang ${status_akun}.`);
  }
  redirect("/akun");
}

export async function aturUlangSandi(id_pengguna: number, _sebelumnya: HasilAksi, form: FormData): Promise<HasilAksi> {
  const { id_pengguna: pelaku } = await wajibPeran(["Ketua RT"]);
  if (id_pengguna === pelaku) redirect("/akun");
  const sandi = skemaSandi.safeParse(bacaSandi(form));
  if (!sandi.success) return ditolak({ sandi: sandi.error.issues[0].message });
  const waktu = await sekarang();
  const password_hash = await hashSandi(sandi.data);

  const { username } = await db.$transaction(async (tx) => {
    const akun = await tx.pengguna.update({
      where: { id_pengguna },
      data: { password_hash, gagal_login: 0, dikunci_sampai: null },
    });
    await catatLog(tx, { id_pengguna: pelaku, aksi: "Ubah", entitas: "PENGGUNA", id_entitas: id_pengguna, waktu });
    return akun;
  });
  await setKilat(`Kata sandi ${username} diatur ulang.`);
  redirect("/akun");
}
