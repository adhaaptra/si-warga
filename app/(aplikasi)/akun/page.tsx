import type { Metadata } from "next";
import { Check } from "lucide-react";
import { ubahStatusAkun } from "./aksi";
import { CapStatus, type StatusCap } from "@/components/ui/CapStatus";
import { KepalaHalaman } from "@/components/ui/KepalaHalaman";
import { Tabel } from "@/components/ui/Tabel";
import { Tautan } from "@/components/ui/Tautan";
import { kelasTombol } from "@/components/ui/Tombol";
import { wajibPeran } from "@/lib/akses";
import { db } from "@/lib/db";
import { sekarang } from "@/lib/waktu";

export const metadata: Metadata = { title: "Akun Pengguna" };

const ATURAN = [
  "Satu akun untuk satu warga dewasa berstatus Aktif (17 tahun ke atas).",
  "Nama pengguna memakai huruf kecil, angka, atau titik; 4 sampai 40 karakter.",
  "Kata sandi minimal 8 karakter dan memuat huruf serta angka.",
  "Login dikunci 15 menit setelah 5 kali gagal berturut-turut.",
];

export default async function AkunPengguna() {
  const saya = await wajibPeran(["Ketua RT"]);
  const waktu = await sekarang();
  const daftar = await db.pengguna.findMany({ orderBy: { id_pengguna: "asc" }, include: { warga: true } });

  return (
    <>
      <KepalaHalaman judul="Akun pengguna" sub={`${daftar.length} akun`}>
        <Tautan href="/akun/baru" className={kelasTombol()}>Tambah akun</Tautan>
      </KepalaHalaman>
      <Tabel
        id="tabel-akun"
        baris={daftar}
        kunci={(u) => u.id_pengguna}
        kosong="Data tidak ditemukan."
        kolom={[
          { judul: "Nama pengguna", isi: (u) => u.username, gaya: "teks-mono break-all" },
          { judul: "Nama", isi: (u) => u.warga.nama_lengkap, gaya: "font-semibold" },
          { judul: "Peran", isi: (u) => u.peran },
          {
            judul: "Status",
            gaya: "flex flex-wrap gap-[6px]",
            isi: (u) => (
              <>
                <CapStatus status={u.status_akun as StatusCap} />
                {u.dikunci_sampai && u.dikunci_sampai > waktu && <CapStatus status="Dikunci" />}
              </>
            ),
          },
          {
            judul: "Aksi",
            gaya: "teks-tebal flex flex-wrap gap-x-[16px] gap-y-[4px] text-hijau-buku",
            isi: (u) => {
              if (u.id_pengguna === saya.id_pengguna) return <span className="font-medium text-teks-3">Akun Anda</span>;
              const aktif = u.status_akun === "Aktif";
              return (
                <>
                  <form action={ubahStatusAkun.bind(null, u.id_pengguna, aktif ? "Nonaktif" : "Aktif")}>
                    <button className="cursor-pointer hover:underline">{aktif ? "Nonaktifkan" : "Aktifkan"}</button>
                  </form>
                  <Tautan href={`/akun/${u.id_pengguna}/sandi`} className="hover:underline">Atur ulang kata sandi</Tautan>
                </>
              );
            },
          },
        ]}
      />
      <section className="kartu">
        <h2 className="teks-h3">Aturan akun</h2>
        <ul className="mt-[10px] flex flex-col gap-[10px]">
          {ATURAN.map((t) => (
            <li key={t} className="flex gap-[8px]">
              <Check size={16} className="mt-[2px] shrink-0 text-setuju" aria-hidden />
              {t}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
