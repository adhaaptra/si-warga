// Fungsi murni tentang rumah dan blok; aman dipakai di server maupun peramban.

export const BLOK = ["A", "B", "C", "D", "E", "F"] as const;
export type Blok = (typeof BLOK)[number];

/** Huruf blok dari alamat "Blok A"; null bila alamatnya bukan Blok A–F. */
export function blokDari(alamat: string): Blok | null {
  const huruf = /^blok\s+([a-f])$/i.exec(alamat.trim())?.[1].toUpperCase();
  return BLOK.find((b) => b === huruf) ?? null;
}

export const blokSah = (nilai: unknown): Blok | null => BLOK.find((b) => b === nilai) ?? null;

export const rumah = (k: { alamat: string; nomor_rumah: string }): string => `${k.alamat} No. ${k.nomor_rumah}`;

/** Kepala keluarga yang berstatus Aktif atau Menunggu. */
export function kepala<T extends { hubungan_keluarga: string; status_warga: string }>(anggota: readonly T[]): T | undefined {
  return anggota.find(
    (w) => w.hubungan_keluarga === "Kepala Keluarga" && (w.status_warga === "Aktif" || w.status_warga === "Menunggu"),
  );
}

/** Kunci petak: "Blok F No. 40", juga untuk alamat yang ditulis "blok f". null bila di luar Blok A–F. */
export function kunciRumah(k: { alamat: string; nomor_rumah: string }): string | null {
  const blok = blokDari(k.alamat);
  return blok && rumah({ alamat: `Blok ${blok}`, nomor_rumah: k.nomor_rumah.trim() });
}

/** Hal yang menunggu di sebuah KK: mutasi Diajukan atau pengajuan perbaikan Diajukan. */
export interface HalMenunggu {
  id: number;
  /** "Bayi Kirana (lahir)" atau "Pekerjaan (Maya Lestari)" */
  teks: string;
}

export interface KKPeta {
  id: number;
  /** Nomor KK tersamar. */
  nomor: string;
  kepala?: string;
  aktif: number;
  nonaktif: boolean;
  menunggu: HalMenunggu[];
  pengajuan: HalMenunggu[];
}

export interface RumahPeta {
  blok: Blok;
  nomor: string;
  /** "Blok B No. 3", sekaligus kunci unik petak. */
  alamat: string;
  kk: KKPeta[];
}

export type KeadaanRumah = "menunggu" | "pengajuan" | "nonaktif" | "biasa";

// numeric: "2" sebelum "10", dan "12" sebelum "12A" sebelum "13".
const urut = new Intl.Collator("id", { numeric: true }).compare;

/** Satu petak per nomor rumah. KK beralamat di luar Blok A–F tidak punya petak, hanya dihitung. */
export function susunPeta(daftar: readonly (KKPeta & { alamat: string; nomor_rumah: string })[]): {
  rumah: RumahPeta[];
  luar: number;
} {
  const petak = new Map<string, RumahPeta>();
  let luar = 0;
  for (const { alamat, nomor_rumah, ...kk } of daftar) {
    const blok = blokDari(alamat);
    const kunci = kunciRumah({ alamat, nomor_rumah });
    if (!blok || !kunci) {
      luar++;
      continue;
    }
    const nomor = nomor_rumah.trim();
    const ada = petak.get(kunci);
    petak.set(kunci, { blok, nomor, alamat: kunci, kk: [...(ada?.kk ?? []), kk] });
  }
  return { rumah: [...petak.values()].sort((a, b) => urut(a.alamat, b.alamat)), luar };
}

export function keadaanRumah({ kk }: RumahPeta): KeadaanRumah {
  if (kk.some((k) => k.menunggu.length)) return "menunggu";
  if (kk.some((k) => k.pengajuan.length)) return "pengajuan";
  return kk.every((k) => k.nonaktif) ? "nonaktif" : "biasa";
}
