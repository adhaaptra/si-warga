import { cookies } from "next/headers";
import { COOKIE_TEMPAT } from "@/lib/konstanta";

// Kata kunci disimpan di cookie, bukan di URL, supaya NIK dan nomor KK lengkap
// tidak masuk riwayat peramban atau log server.
const DAFTAR = ["kk", "warga"] as const;
type Daftar = (typeof DAFTAR)[number];

const PANJANG_KATA = 100;
const cookieTempat = (daftar: Daftar) => `${COOKIE_TEMPAT}_${daftar}`;
const namaCookie = (daftar: Daftar) => `siwarga_cari_${daftar}`;

export async function bacaCari(daftar: Daftar): Promise<string> {
  return (await cookies()).get(namaCookie(daftar))?.value ?? "";
}

export async function setCari(daftar: Daftar, kata: string): Promise<void> {
  const nilai = kata.trim().slice(0, PANJANG_KATA);
  (await cookies()).set(namaCookie(daftar), nilai, { httpOnly: true, sameSite: "lax", path: "/" });
}

/** Dipanggil saat masuk dan keluar, supaya pencarian tidak terbawa ke pengguna berikutnya. */
export async function hapusCari(): Promise<void> {
  const kue = await cookies();
  for (const daftar of DAFTAR) {
    kue.delete(namaCookie(daftar));
    kue.delete(cookieTempat(daftar));
  }
}

/** URL daftar dengan saringan dan halaman terakhir yang dibuka (dicatat IngatDaftar). */
export async function jalurDaftar(daftar: Daftar): Promise<string> {
  const tempat = new URLSearchParams((await cookies()).get(cookieTempat(daftar))?.value);
  return tautan(`/${daftar}`, Object.fromEntries(["blok", "st", "jk", "hal"].map((k) => [k, tempat.get(k)])));
}

/** Menyusun URL daftar dari saringan yang terisi saja. */
export function tautan(jalur: string, param: Readonly<Record<string, string | number | null | undefined>>): string {
  const terisi = Object.entries(param).filter(([, v]) => v !== "" && v !== null && v !== undefined);
  const kueri = new URLSearchParams(terisi.map(([k, v]) => [k, String(v)])).toString();
  return kueri ? `${jalur}?${kueri}` : jalur;
}
