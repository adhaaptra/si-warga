import { idBaru, type Tx } from "@/lib/db";
import type { AksiLog, EntitasLog } from "@/lib/konstanta";

interface CatatanLog {
  id_pengguna: number;
  aksi: AksiLog;
  entitas: EntitasLog;
  id_entitas: number;
  waktu: Date;
}

/** Menambah satu baris log di transaksi yang sama dengan perubahan datanya. */
export async function catatLog(tx: Tx, catatan: CatatanLog): Promise<void> {
  await tx.log_aktivitas.create({ data: { id_log: await idBaru(tx, "log_aktivitas"), ...catatan } });
}
