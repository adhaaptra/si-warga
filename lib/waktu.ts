import { cookies } from "next/headers";

export { dariWib, jamWib, tglKeDb, tglWib } from "@/lib/format";

export const COOKIE_GESER = "siwarga_uji_geser";

/** Satu-satunya sumber waktu. Geseran hanya berlaku bila SIWARGA_MODE_UJI=1. */
export function jam(geser?: string): Date {
  const ms = process.env.SIWARGA_MODE_UJI === "1" ? Number(geser) || 0 : 0;
  return new Date(Date.now() + ms);
}

/** Waktu sekarang untuk halaman, server action, dan route handler. */
export async function sekarang(): Promise<Date> {
  return jam((await cookies()).get(COOKIE_GESER)?.value);
}
