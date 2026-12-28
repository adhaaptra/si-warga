import { LogOut } from "lucide-react";
import { TautanMenu } from "./TautanMenu";
import { Logo } from "@/components/ui/Logo";
import { keluar } from "@/app/(publik)/masuk/aksi";
import { MENU, type PenggunaAktif } from "@/lib/akses";

/** Menu samping 248 px untuk layar mulai 900 px. */
export function MenuSamping({ pengguna }: { pengguna: PenggunaAktif }) {
  return (
    <aside className="sticky top-0 hidden h-dvh w-[248px] shrink-0 flex-col overflow-y-auto bg-hijau-buku pt-[28px] pb-[24px] pl-[16px] text-teks-terang-2 lebar:flex">
      <div className="pr-[16px] pl-[14px]">
        <div className="flex items-center gap-[10px]">
          <Logo ukuran={28} />
          <p className="teks-h2 text-teks-terang">SI Warga</p>
        </div>
        <p className="teks-kecil mt-[6px]">
          RT 07 / RW 04
          <br />
          Desa Mekar Harmoni
        </p>
        <div className="mt-[18px] mb-[22px] h-[5px] w-[186px] border-y border-teks-terang-2" />
      </div>
      <nav aria-label="Menu utama" className="flex flex-col gap-[4px]">
        {MENU[pengguna.peran].map((item) => (
          <TautanMenu key={item.href} item={item} gaya="samping" />
        ))}
      </nav>
      <div className="mt-auto pt-[24px] pr-[16px] pl-[14px]">
        <p className="teks-tebal text-teks-terang">{pengguna.nama}</p>
        <p className="teks-kecil mt-[2px]">{pengguna.peran}</p>
        <form action={keluar}>
          <button
            data-act="keluar"
            className="teks-kecil mt-[14px] flex cursor-pointer items-center gap-[8px] hover:text-teks-terang"
          >
            <LogOut size={16} aria-hidden />
            Keluar
          </button>
        </form>
      </div>
    </aside>
  );
}
