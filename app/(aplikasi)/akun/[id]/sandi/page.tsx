import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { aturUlangSandi } from "../../aksi";
import { FormSandi } from "../../FormAkun";
import { KepalaHalaman } from "@/components/ui/KepalaHalaman";
import { wajibPeran } from "@/lib/akses";
import { db } from "@/lib/db";
import { idDari } from "@/lib/validasi/umum";

export const metadata: Metadata = { title: "Atur ulang kata sandi" };

export default async function AturUlangSandi({ params }: PageProps<"/akun/[id]/sandi">) {
  const saya = await wajibPeran(["Ketua RT"]);
  const id_pengguna = idDari((await params).id);
  if (id_pengguna === saya.id_pengguna) redirect("/akun");
  const akun = id_pengguna && (await db.pengguna.findUnique({ where: { id_pengguna }, include: { warga: true } }));
  if (!akun) notFound();
  return (
    <>
      <KepalaHalaman judul="Atur ulang kata sandi" sub={`${akun.username} · ${akun.warga.nama_lengkap}`} />
      <FormSandi aksi={aturUlangSandi.bind(null, akun.id_pengguna)} />
    </>
  );
}
