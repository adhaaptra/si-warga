"use client";

import { MedanWarga } from "@/components/ui/MedanWarga";
import { Spanduk } from "@/components/ui/Spanduk";
import { Tautan } from "@/components/ui/Tautan";
import { kelasTombol, Tombol } from "@/components/ui/Tombol";
import { useFormulir, type AksiFormulir } from "@/components/ui/useFormulir";
import type { OpsiKK } from "@/lib/data";
import type { IsianWarga } from "@/lib/validasi/warga";

interface FormWargaProps {
  aksi: AksiFormulir;
  /** Tujuan tombol Batal. */
  batal: string;
  awal?: IsianWarga;
  nikBoleh?: boolean;
  opsiKK: readonly OpsiKK[];
  hariIni: string;
}

export function FormWarga({ aksi, batal, ...medan }: FormWargaProps) {
  const { hasil, galat, menunggu, atribut } = useFormulir(aksi);
  return (
    <form {...atribut} id="form-warga" className="kartu flex flex-col gap-[20px]">
      {hasil.pesan && <Spanduk jenis="galat">{hasil.pesan}</Spanduk>}
      <div className="kisi-isian">
        <MedanWarga {...medan} galat={galat} />
      </div>
      <div className="flex gap-[12px]">
        <Tombol disabled={menunggu}>Simpan</Tombol>
        <Tautan href={batal} className={kelasTombol("sekunder")}>
          Batal
        </Tautan>
      </div>
    </form>
  );
}
