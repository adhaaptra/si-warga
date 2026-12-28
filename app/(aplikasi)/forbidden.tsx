import { Lock } from "lucide-react";
import { Tautan } from "@/components/ui/Tautan";
import { kelasTombol } from "@/components/ui/Tombol";
import { beranda, wajibMasuk } from "@/lib/akses";

export default async function AksesDitolak() {
  const { peran } = await wajibMasuk();
  return (
    <section
      id="akses-ditolak"
      className="mt-[16px] flex max-w-[560px] flex-col gap-[14px] rounded-[14px] border border-garis bg-permukaan p-[24px] lebar:mt-0"
    >
      <title>Akses ditolak – SI Warga</title>
      <div className="flex size-[44px] items-center justify-center rounded-full bg-tolak-muda text-tolak">
        <Lock size={22} aria-hidden />
      </div>
      <h1 className="teks-h1 text-tolak">Akses ditolak</h1>
      <p className="text-teks-2">
        Halaman ini tidak tersedia untuk peran {peran}. Anda hanya dapat membuka menu yang tampil di{" "}
        <span className="hidden lebar:inline">samping</span>
        {/* Di ponsel, menu Warga ada di bawah; menu Ketua dan Sekretaris RT ada di atas. */}
        <span className="lebar:hidden">{peran === "Warga" ? "bilah bawah" : "bilah atas"}</span>.
      </p>
      <Tautan href={beranda(peran)} className={`${kelasTombol()} lebar:self-start`}>
        Kembali ke halaman awal
      </Tautan>
    </section>
  );
}
