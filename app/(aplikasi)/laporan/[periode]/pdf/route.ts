import { notFound } from "next/navigation";
import { wajibPeran } from "@/lib/akses";
import { dataRekap } from "@/lib/data";
import { namaBulan, periode, tglWib } from "@/lib/format";
import { setKilat } from "@/lib/kilat";
import { pdfLaporan } from "@/lib/pdf";
import { daftarBulan, rekap } from "@/lib/rekap";
import { sekarang } from "@/lib/waktu";

export async function GET(_: Request, { params }: RouteContext<"/laporan/[periode]/pdf">): Promise<Response> {
  const { nama } = await wajibPeran(["Ketua RT", "Sekretaris RT"]);
  const diminta = (await params).periode;
  const waktu = await sekarang();
  const hariIni = tglWib(waktu);
  const bulan = daftarBulan(hariIni).find((b) => periode(b.y, b.m) === diminta);
  if (!bulan) notFound();

  const { y, m } = bulan;
  const isi = pdfLaporan(rekap(await dataRekap(), y, m, hariIni), { y, m, pembuat: nama, waktu });
  const berkas = `laporan-rt07-${diminta}.pdf`;
  await setKilat(`Laporan ${namaBulan(y, m)} diunduh sebagai ${berkas}.`);
  return new Response(isi, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${berkas}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
