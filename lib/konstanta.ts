// Pilihan nilai kolom (pengganti ENUM) dan batas panjang (pengganti CHAR/VARCHAR).

export const STATUS_KK = ["Aktif", "Nonaktif"] as const;
export const JENIS_KELAMIN = ["L", "P"] as const;
export const STATUS_PERKAWINAN = ["Belum kawin", "Kawin", "Cerai hidup", "Cerai mati"] as const;
export const HUBUNGAN_KELUARGA = ["Kepala Keluarga", "Istri", "Suami", "Anak", "Lainnya"] as const;
export const STATUS_WARGA = ["Menunggu", "Aktif", "Pindah", "Meninggal"] as const;
export const JENIS_MUTASI = ["Lahir", "Datang", "Pindah", "Meninggal"] as const;
export const STATUS_PROSES = ["Diajukan", "Disetujui", "Ditolak"] as const;
export const PERAN = ["Warga", "Sekretaris RT", "Ketua RT"] as const;
export const STATUS_AKUN = ["Aktif", "Nonaktif"] as const;
export const AKSI_LOG = ["Login", "Tambah", "Ubah", "Setujui", "Tolak"] as const;
export const ENTITAS_LOG = ["KARTU_KELUARGA", "WARGA", "MUTASI", "PENGAJUAN_PERBAIKAN", "PENGGUNA"] as const;

export type Peran = (typeof PERAN)[number];
export type JenisMutasi = (typeof JENIS_MUTASI)[number];
export type AksiLog = (typeof AKSI_LOG)[number];
export type EntitasLog = (typeof ENTITAS_LOG)[number];

export const KOLOM_PERBAIKAN = {
  nama_lengkap: "Nama lengkap",
  tempat_lahir: "Tempat lahir",
  tanggal_lahir: "Tanggal lahir",
  status_perkawinan: "Status perkawinan",
  pekerjaan: "Pekerjaan",
  no_hp: "Nomor HP",
} as const;
export type KolomPerbaikan = keyof typeof KOLOM_PERBAIKAN;

export const PANJANG_MAKS = {
  alamat: 150,
  nomor_rumah: 10,
  nama_lengkap: 100,
  tempat_lahir: 60,
  pekerjaan: 60,
  no_hp: 15,
  nilai_usulan: 150,
  username: 40,
} as const;

export const BULAN = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
] as const;

/** Bulan pertama yang punya laporan. */
export const MULAI_LAPORAN = { y: 2026, m: 10 } as const;

/** Tenggat proses pengajuan perbaikan: 3 x 24 jam. */
export const TENGGAT_PENGAJUAN_MS = 72 * 3600 * 1000;

export const BATAS_SESI_MS = 30 * 60 * 1000;
export const MAKS_GAGAL_LOGIN = 5;
export const LAMA_KUNCI_MS = 15 * 60 * 1000;

/** Hasil server action formulir yang gagal. Bila berhasil, action mengalihkan halaman. */
export interface HasilAksi {
  /** Pesan galat umum di spanduk. */
  pesan?: string;
  /** Pesan galat per isian. */
  galat?: Record<string, string>;
  /** Isian terakhir, supaya formulir tidak kosong setelah gagal. */
  nilai?: Record<string, string>;
}

export const COOKIE_KILAT = "siwarga_kilat";
/** Diikuti nama daftarnya, misalnya siwarga_tempat_warga. Hanya berisi saringan, tanpa data warga. */
export const COOKIE_TEMPAT = "siwarga_tempat";
