import { cookies } from "next/headers";
import { COOKIE_KILAT } from "@/lib/konstanta";

/** Menitipkan pesan sukses untuk halaman tujuan. Ditampilkan KepalaHalaman, lalu dihapus HapusKilat. */
export async function setKilat(teks: string): Promise<void> {
  (await cookies()).set(COOKIE_KILAT, teks, { path: "/", sameSite: "lax", maxAge: 60 });
}

export async function bacaKilat(): Promise<string | undefined> {
  return (await cookies()).get(COOKIE_KILAT)?.value;
}
