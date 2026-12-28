"use client";

import { useEffect } from "react";
import { COOKIE_KILAT } from "@/lib/konstanta";

/**
 * Pesan sukses hanya tampil sekali: cookie-nya dihapus begitu halaman tampil. Tanpa daftar dependensi,
 * supaya ikut berjalan saat halaman yang sama digambar ulang dengan pesan baru.
 */
export function HapusKilat() {
  useEffect(() => {
    document.cookie = `${COOKIE_KILAT}=; path=/; max-age=0`;
  });
  return null;
}
