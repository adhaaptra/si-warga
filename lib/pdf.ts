import { jsPDF } from "jspdf";
import { jamWib, namaBulan, tglPendek, tglWib } from "@/lib/format";
import type { Rekap } from "@/lib/rekap";

interface KeteranganPDF {
  y: number;
  m: number;
  pembuat: string;
  waktu: Date;
}

const tanda = (n: number, t: string) => (n ? `${t}${n}` : "0");

/** Isi dan tata letaknya sama dengan buatPDF() di prototipe lama. */
export function pdfLaporan(r: Rekap, { y, m, pembuat, waktu }: KeteranganPDF): ArrayBuffer {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  doc.setProperties({ title: `Laporan kependudukan ${namaBulan(y, m)}`, creator: "SI Warga (prototipe)" });
  doc.setFont("helvetica", "bold").setFontSize(15).text("Laporan Kependudukan Bulanan", 20, 24);
  doc.setFont("helvetica", "normal").setFontSize(11);
  doc.text("RT 07/RW 04 Desa Mekar Harmoni (fiktif)", 20, 31);
  doc.text(`Periode: ${namaBulan(y, m)}`, 20, 37);

  const tabel = (judul: string, baris: readonly (readonly [string, string | number])[], y0: number): number => {
    doc.setFont("helvetica", "bold").text(judul, 20, y0);
    let yy = y0 + 4;
    doc.setLineWidth(0.3).setFillColor(235, 238, 242).rect(20, yy, 120, 8, "F");
    doc.text("Uraian", 23, yy + 5.5);
    doc.text("Jumlah", 137, yy + 5.5, { align: "right" });
    yy += 8;
    doc.setFont("helvetica", "normal");
    baris.forEach(([uraian, jumlah], i) => {
      if (i === baris.length - 1) doc.setFont("helvetica", "bold");
      doc.text(uraian, 23, yy + 5.5);
      doc.text(String(jumlah), 137, yy + 5.5, { align: "right" });
      yy += 8;
      doc.line(20, yy, 140, yy);
    });
    doc.setFont("helvetica", "normal");
    return yy;
  };

  const akhirMutasi = tabel(
    "Mutasi penduduk",
    [
      ["Warga awal bulan", r.awal],
      ["Lahir", tanda(r.lahir, "+")],
      ["Datang", tanda(r.datang, "+")],
      ["Meninggal", tanda(r.meninggal, "-")],
      ["Pindah", tanda(r.pindah, "-")],
      ["Warga akhir bulan", r.akhir],
    ],
    50,
  );
  const akhir = tabel(
    "Komposisi akhir bulan",
    [
      ["Laki-laki", r.l],
      ["Perempuan", r.p],
      ["Usia 0-17 tahun", r.u0],
      ["Usia 18-59 tahun", r.u18],
      ["Usia 60 tahun ke atas", r.u60],
      ["Jumlah KK", r.kk],
    ],
    akhirMutasi + 12,
  );

  doc.setFontSize(9.5);
  doc.text("Hanya mutasi berstatus Disetujui yang dihitung. Laporan ini hanya memuat angka agregat.", 20, akhir + 12);
  doc.text(
    `Dibuat oleh ${pembuat} melalui SI Warga pada ${tglPendek(tglWib(waktu))}, ${jamWib(waktu)}. Data dummy untuk keperluan akademik.`,
    20,
    akhir + 18,
  );
  return doc.output("arraybuffer");
}
