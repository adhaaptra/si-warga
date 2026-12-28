import { redirect } from "next/navigation";
import { beranda, wajibMasuk } from "@/lib/akses";

export default async function Beranda() {
  redirect(beranda((await wajibMasuk()).peran));
}
