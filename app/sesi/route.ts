import { cookies } from "next/headers";
import { penggunaAktif } from "@/lib/akses";
import { bacaToken, COOKIE_SESI, sisaSesi } from "@/lib/sesi";
import { sekarang } from "@/lib/waktu";

/** Sisa waktu sesi dalam milidetik untuk PenjagaSesi; 0 berarti sesi sudah berakhir. */
async function jawab(): Promise<Response> {
  const sesi = (await penggunaAktif()) && (await bacaToken((await cookies()).get(COOKIE_SESI)?.value));
  const sisa = sesi ? Math.max(0, sisaSesi(sesi, await sekarang())) : 0;
  return Response.json({ sisa }, { headers: { "Cache-Control": "no-store" } });
}

/** Tidak memperpanjang sesi. */
export const GET = jawab;

/** Diperpanjang oleh proxy sebelum sampai ke sini. */
export const POST = jawab;
