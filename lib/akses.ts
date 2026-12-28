import { cookies } from "next/headers";
import { forbidden, redirect } from "next/navigation";
import { cache } from "react";
import type { NamaIkon } from "@/components/kerangka/TautanMenu";
import { db } from "@/lib/db";
import type { Peran } from "@/lib/konstanta";
import { bacaToken, COOKIE_SESI, sidikSandi, sisaSesi } from "@/lib/sesi";
import { sekarang } from "@/lib/waktu";

export interface PenggunaAktif {
  id_pengguna: number;
  id_warga: number;
  username: string;
  nama: string;
  peran: Peran;
}

export interface ItemMenu {
  href: string;
  label: string;
  /** Label pendek untuk bilah tab ponsel. */
  singkat?: string;
  ikon: NamaIkon;
}

export const MENU: Readonly<Record<Peran, readonly ItemMenu[]>> = {
  "Sekretaris RT": [
    { href: "/dasbor", label: "Dasbor", ikon: "dasbor" },
    { href: "/kk", label: "Data KK", ikon: "kk" },
    { href: "/warga", label: "Data Warga", ikon: "warga" },
    { href: "/mutasi", label: "Mutasi", ikon: "mutasi" },
    { href: "/pengajuan", label: "Pengajuan Perbaikan", ikon: "pengajuan" },
    { href: "/laporan", label: "Laporan", ikon: "laporan" },
  ],
  "Ketua RT": [
    { href: "/dasbor", label: "Dasbor", ikon: "dasbor" },
    { href: "/warga", label: "Data Warga", ikon: "warga" },
    { href: "/verifikasi", label: "Verifikasi Mutasi", ikon: "verifikasi" },
    { href: "/laporan", label: "Laporan", ikon: "laporan" },
    { href: "/akun", label: "Akun Pengguna", ikon: "akun" },
    { href: "/log", label: "Log Aktivitas", ikon: "log" },
  ],
  Warga: [
    { href: "/kk-saya", label: "Data KK Saya", singkat: "KK Saya", ikon: "kk" },
    { href: "/ajukan", label: "Ajukan Perbaikan", singkat: "Ajukan", ikon: "pengajuan" },
    { href: "/status-pengajuan", label: "Status Pengajuan", singkat: "Status", ikon: "status" },
  ],
};

export const beranda = (peran: Peran): "/kk-saya" | "/dasbor" => (peran === "Warga" ? "/kk-saya" : "/dasbor");

/** Pengguna dari cookie sesi yang sah dan belum kedaluwarsa, dengan akun Aktif dan kata sandi yang belum diganti. */
export const penggunaAktif = cache(async (): Promise<PenggunaAktif | null> => {
  const sesi = await bacaToken((await cookies()).get(COOKIE_SESI)?.value);
  if (!sesi || sisaSesi(sesi, await sekarang()) < 0) return null;
  const akun = await db.pengguna.findUnique({
    where: { id_pengguna: sesi.id_pengguna },
    select: {
      id_pengguna: true,
      id_warga: true,
      username: true,
      peran: true,
      status_akun: true,
      password_hash: true,
      warga: { select: { nama_lengkap: true } },
    },
  });
  if (akun?.status_akun !== "Aktif" || sidikSandi(akun.password_hash) !== sesi.sidik) return null;
  return {
    id_pengguna: akun.id_pengguna,
    id_warga: akun.id_warga,
    username: akun.username,
    nama: akun.warga.nama_lengkap,
    peran: akun.peran as Peran,
  };
});

export async function wajibMasuk(): Promise<PenggunaAktif> {
  const pengguna = await penggunaAktif();
  if (pengguna) return pengguna;
  const pernahMasuk = (await cookies()).has(COOKIE_SESI);
  redirect(`/masuk?sebab=${pernahMasuk ? "habis" : "belum"}`);
}

/** Dipanggil di setiap halaman, server action, dan route handler. */
export async function wajibPeran(peran: readonly Peran[]): Promise<PenggunaAktif> {
  const pengguna = await wajibMasuk();
  if (!peran.includes(pengguna.peran)) forbidden();
  return pengguna;
}
