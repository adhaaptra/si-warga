import { Tautan } from "@/components/ui/Tautan";
import { kelasTombol } from "@/components/ui/Tombol";

export default function TidakDitemukan() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-[400px] flex-col items-start justify-center gap-[14px] px-[20px]">
      <h1 className="teks-h1">Halaman tidak ditemukan</h1>
      <p className="text-teks-2">Alamat yang dibuka tidak ada di SI Warga.</p>
      <Tautan href="/" className={kelasTombol()}>
        Kembali ke halaman awal
      </Tautan>
    </main>
  );
}
