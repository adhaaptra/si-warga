import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Lock } from "lucide-react";
import { kembalikanData } from "./aksi";
import { FormMasuk } from "./FormMasuk";
import type { JenisSpanduk } from "@/components/ui/Spanduk";
import { Logo } from "@/components/ui/Logo";
import { Tombol } from "@/components/ui/Tombol";
import { beranda, penggunaAktif } from "@/lib/akses";

export const metadata: Metadata = { title: "Masuk" };

const PESAN_SEBAB = new Map<unknown, { jenis: JenisSpanduk; teks: string }>([
  ["belum", { jenis: "info", teks: "Silakan masuk terlebih dahulu." }],
  ["habis", { jenis: "info", teks: "Sesi berakhir karena tidak aktif selama 30 menit. Silakan masuk kembali." }],
  ["keluar", { jenis: "info", teks: "Anda telah keluar." }],
  ["reset", { jenis: "sukses", teks: "Data dummy dikembalikan ke kondisi awal." }],
]);

export default async function HalamanMasuk({ searchParams }: PageProps<"/masuk">) {
  const pengguna = await penggunaAktif();
  if (pengguna) redirect(beranda(pengguna.peran));
  const { sebab } = await searchParams;

  return (
    <div className="flex min-h-dvh flex-col lebar:flex-row">
      <PanelMerek />
      <main className="flex flex-1 items-center justify-center px-[20px] py-[32px]">
        <div className="flex w-full max-w-[400px] flex-col gap-[18px]">
          <div className="flex flex-col gap-[6px]">
            <h1 className="teks-h1">Masuk</h1>
            <p className="text-teks-2">Masuk untuk mengelola data warga RT 07/RW 04.</p>
          </div>
          <FormMasuk key={String(sebab)} pesanAwal={PESAN_SEBAB.get(sebab)} />
          <p className="teks-kecil flex gap-[8px] text-teks-2">
            <Lock size={16} className="mt-px shrink-0" aria-hidden />
            Akun dikunci 15 menit setelah 5 kali gagal masuk.
          </p>
          <hr className="border-garis" />
          <p className="teks-kecil text-teks-2">Akun uji tercantum pada Lampiran C laporan.</p>
          {process.env.SIWARGA_DEMO === "1" && (
            <form action={kembalikanData}>
              <Tombol tipe="teks">Kembalikan data dummy awal</Tombol>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}

function PanelMerek() {
  return (
    <aside className="flex flex-col justify-between bg-hijau-buku px-[20px] pt-[24px] pb-[20px] text-teks-terang-2 lebar:w-[600px] lebar:max-w-[42%] lebar:p-[64px]">
      <div>
        <div className="flex items-center gap-[14px]">
          <Logo ukuran={40} />
          <p className="teks-h1 text-teks-terang">SI Warga</p>
        </div>
        <p className="mt-[12px]">
          Buku induk warga RT 07/RW 04
          <br />
          Desa Mekar Harmoni (fiktif)
        </p>
      </div>
      <MotifPeta />
      <p className="teks-kecil hidden lebar:block">Prototipe berdata dummy untuk RT fiktif.</p>
    </aside>
  );
}

/** Hiasan: enam blok berisi 25 rumah, dengan Blok B No. 3 terisi. */
function MotifPeta() {
  return (
    <svg viewBox="0 0 470 276" className="hidden w-full -translate-y-[12px] lebar:block" aria-hidden>
      {["A", "B", "C", "D", "E", "F"].map((blok, i) => (
        <g key={blok} transform={`translate(${(i % 3) * 170} ${Math.floor(i / 3) * 156})`}>
          <text y={11} className="teks-cap fill-teks-terang-2 opacity-80">{`Blok ${blok}`}</text>
          {Array.from({ length: 25 }, (_, n) => {
            const dipilih = blok === "B" && n === 2;
            return (
              <rect
                key={n}
                x={(n % 5) * 27 + 0.5}
                y={Math.floor(n / 5) * 21 + 20.5}
                width={21}
                height={15}
                rx={2.5}
                className={dipilih ? "fill-teks-terang stroke-teks-terang" : "fill-none stroke-teks-terang-2"}
              />
            );
          })}
        </g>
      ))}
    </svg>
  );
}
