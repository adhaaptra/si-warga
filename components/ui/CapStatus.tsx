const WARNA = {
  Disetujui: "text-setuju",
  Ditolak: "text-tolak",
  Diajukan: "text-tunggu",
  Menunggu: "text-tunggu",
  Aktif: "text-hijau-buku",
  Pindah: "text-nonaktif",
  Meninggal: "text-nonaktif",
  Nonaktif: "text-nonaktif",
  Dikunci: "text-tolak",
} as const;

export type StatusCap = keyof typeof WARNA;

interface CapStatusProps {
  status: StatusCap;
  /** Baris kedua cap besar, misalnya "RT 07 · 28.12.2026". Bila diisi, cap tampil besar. */
  keterangan?: string;
  className?: string;
}

/**
 * Cap karet: bergaris tanpa isi, garis sewarna dengan teksnya. Garis 1,5 px digambar sebagai bayangan
 * karena peramban membulatkan border pecahan ke bawah.
 */
export function CapStatus({ status, keterangan, className = "" }: CapStatusProps) {
  if (!keterangan) {
    return (
      <span
        className={`teks-cap inline-block rounded-[3px] px-[9.5px] pt-[5.5px] pb-[4.5px] whitespace-nowrap shadow-[inset_0_0_0_1.5px_currentColor] ${WARNA[status]} ${className}`}
      >
        {status}
      </span>
    );
  }
  return (
    <span className={`inline-block rounded-[9px] border-3 border-current p-[4px] ${WARNA[status]} ${className}`}>
      <span className="flex flex-col items-center gap-[2px] rounded-[6px] px-[19.5px] pt-[9.5px] pb-[8.5px] whitespace-nowrap shadow-[inset_0_0_0_1.5px_currentColor]">
        <span className="teks-cap-besar">{status}</span>
        <span className="teks-cap">{keterangan}</span>
      </span>
    </span>
  );
}
