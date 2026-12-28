import { createHash } from "node:crypto";
import { jwtVerify, SignJWT } from "jose";
import { BATAS_SESI_MS } from "@/lib/konstanta";

export const COOKIE_SESI = "siwarga_sesi";

export interface Sesi {
  id_pengguna: number;
  /** Waktu aktivitas terakhir, milidetik. */
  aktif_pada: number;
  /** Sidik hash kata sandi saat masuk (lihat sidikSandi). */
  sidik: string;
}

/**
 * Sidik pendek dari hash kata sandi. Disimpan di token supaya sesi lama putus begitu kata sandinya
 * diganti, tanpa kolom atau tabel sesi.
 */
export const sidikSandi = (password_hash: string): string =>
  createHash("sha256").update(password_hash).digest("base64url").slice(0, 16);

function kunci(): Uint8Array {
  const rahasia = process.env.SESI_RAHASIA ?? "";
  if (rahasia.length < 32) {
    throw new Error("SESI_RAHASIA belum diatur atau kurang dari 32 karakter. Lihat .env.example.");
  }
  return new TextEncoder().encode(rahasia);
}

export async function buatToken(sesi: Sesi): Promise<string> {
  return new SignJWT({ id: sesi.id_pengguna, aktif: sesi.aktif_pada, sidik: sesi.sidik })
    .setProtectedHeader({ alg: "HS256" })
    .sign(kunci());
}

/** Isi token bila tanda tangannya sah. Kedaluwarsa diperiksa terpisah lewat sisaSesi(). */
export async function bacaToken(token: string | undefined): Promise<Sesi | null> {
  if (!token) return null;
  const rahasia = kunci();
  try {
    const { payload } = await jwtVerify(token, rahasia, { algorithms: ["HS256"] });
    const { id, aktif, sidik } = payload;
    if (typeof id !== "number" || typeof aktif !== "number" || typeof sidik !== "string") return null;
    return { id_pengguna: id, aktif_pada: aktif, sidik };
  } catch {
    return null; // tanda tangan atau bentuk token tidak sah: perlakukan sebagai tidak masuk
  }
}

/** Sisa waktu sesi dalam milidetik; negatif berarti sudah berakhir. */
export function sisaSesi(sesi: Sesi, waktu: Date): number {
  return BATAS_SESI_MS - (waktu.getTime() - sesi.aktif_pada);
}

export function opsiCookieSesi(kepala: Headers) {
  return {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: kepala.get("x-forwarded-proto")?.startsWith("https") ?? false,
  } as const;
}
