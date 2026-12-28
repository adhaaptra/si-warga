"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Tombol } from "@/components/ui/Tombol";

/** Mengunduh PDF lalu memuat ulang halaman, supaya pesan sukses dari server ikut tampil. */
export function UnduhPDF({ periode }: { periode: string }) {
  const router = useRouter();
  const [menunggu, setMenunggu] = useState(false);
  const [gagal, setGagal] = useState(false);

  const unduh = async () => {
    setMenunggu(true);
    setGagal(false);
    try {
      const respons = await fetch(`/laporan/${periode}/pdf`);
      if (!respons.ok || respons.headers.get("Content-Type") !== "application/pdf") throw new Error("bukan PDF");
      const url = URL.createObjectURL(await respons.blob());
      const a = document.createElement("a");
      a.href = url;
      a.download = `laporan-rt07-${periode}.pdf`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 30_000);
      router.refresh();
    } catch {
      setGagal(true); // server tidak terjangkau, atau sesi sudah berakhir
    } finally {
      setMenunggu(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-[12px]">
      {gagal && (
        <p role="alert" className="teks-kecil text-tolak">
          Unduhan tidak dapat dilakukan. Muat ulang halaman lalu coba lagi.
        </p>
      )}
      <Tombol id="b-pdf" type="button" onClick={unduh} disabled={menunggu}>
        Unduh PDF
      </Tombol>
    </div>
  );
}
