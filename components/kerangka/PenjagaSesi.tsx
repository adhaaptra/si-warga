"use client";

import { useEffect } from "react";
import { BATAS_SESI_MS } from "@/lib/konstanta";

const JEDA_PERPANJANG_MS = 5_000;
const JEDA_COBA_ULANG_MS = 15_000;

/**
 * Klik dan ketikan memperpanjang sesi, dan halaman kembali ke /masuk begitu sesi berakhir.
 * Yang memutuskan tetap server; komponen ini hanya bertanya lewat /sesi.
 */
export function PenjagaSesi() {
  useEffect(() => {
    let pewaktu: ReturnType<typeof setTimeout> | undefined;
    let terakhir = Date.now();

    const jadwalkan = (ms: number) => {
      clearTimeout(pewaktu);
      pewaktu = setTimeout(() => void tanya("GET"), ms);
    };

    const tanya = async (method: "GET" | "POST") => {
      try {
        const respons = await fetch("/sesi", { method, cache: "no-store" });
        const { sisa } = (await respons.json()) as { sisa: number };
        // Muat ulang penuh, supaya data warga yang sudah ada di memori halaman ikut terbuang.
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        if (sisa <= 0) location.assign("/masuk?sebab=habis");
        else jadwalkan(sisa + 1_000);
      } catch {
        jadwalkan(JEDA_COBA_ULANG_MS); // server sedang tidak terjangkau
      }
    };

    const aktivitas = (peristiwa: Event) => {
      // Perpanjangan yang jawabannya datang setelah keluar akan menghidupkan lagi sesinya.
      if (peristiwa.target instanceof Element && peristiwa.target.closest("[data-act=keluar]")) return;
      if (Date.now() - terakhir < JEDA_PERPANJANG_MS) return;
      terakhir = Date.now();
      void tanya("POST");
    };

    jadwalkan(BATAS_SESI_MS + 1_000);
    document.addEventListener("pointerdown", aktivitas, true);
    document.addEventListener("keydown", aktivitas, true);
    return () => {
      clearTimeout(pewaktu);
      document.removeEventListener("pointerdown", aktivitas, true);
      document.removeEventListener("keydown", aktivitas, true);
    };
  }, []);

  return null;
}
