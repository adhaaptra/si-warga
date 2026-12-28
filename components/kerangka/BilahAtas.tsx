import { LogOut } from "lucide-react";
import { TautanMenu } from "./TautanMenu";
import { Logo } from "@/components/ui/Logo";
import { keluar } from "@/app/(publik)/masuk/aksi";
import { MENU, type PenggunaAktif } from "@/lib/akses";

/** Bilah atas untuk layar di bawah 900 px. Menu Warga ada di BilahTab, bukan di sini. */
export function BilahAtas({ pengguna }: { pengguna: PenggunaAktif }) {
  return (
    <header className="bg-hijau-buku text-teks-terang-2 lebar:hidden">
      <div className="flex items-center justify-between gap-[12px] px-[20px] pt-[18px] pb-[16px]">
        <div className="flex min-w-0 items-center gap-[12px]">
          <Logo ukuran={26} />
          <div className="min-w-0">
            <p className="teks-h3 text-teks-terang">SI Warga</p>
            <p className="teks-kecil mt-[2px] truncate">
              {pengguna.nama} · {pengguna.peran}
            </p>
          </div>
        </div>
        <form action={keluar}>
          <button data-act="keluar" aria-label="Keluar" className="-m-[12px] cursor-pointer p-[12px]">
            <LogOut size={20} aria-hidden />
          </button>
        </form>
      </div>
      {pengguna.peran !== "Warga" && (
        <nav aria-label="Menu utama" className="flex gap-[4px] overflow-x-auto px-[12px] pb-[12px]">
          {MENU[pengguna.peran].map((item) => (
            <TautanMenu key={item.href} item={item} gaya="mendatar" />
          ))}
        </nav>
      )}
    </header>
  );
}
