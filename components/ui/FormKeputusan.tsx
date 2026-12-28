"use client";

import { AreaTeks } from "@/components/ui/Isian";
import { Spanduk } from "@/components/ui/Spanduk";
import { Tombol } from "@/components/ui/Tombol";
import { useFormulir, type AksiFormulir } from "@/components/ui/useFormulir";

interface FormKeputusanProps {
  aksi: AksiFormulir;
  idCatatan: string;
  placeholder: string;
  bantuan: string;
  labelSetuju: string;
  /** Penjelasan akibat keputusan, di bawah tombol. */
  penjelasan?: string;
}

/** Setujui atau tolak, dipakai Verifikasi Mutasi dan Pengajuan Perbaikan. */
export function FormKeputusan({ aksi, idCatatan, placeholder, bantuan, labelSetuju, penjelasan }: FormKeputusanProps) {
  const { hasil, galat, menunggu, atribut } = useFormulir(aksi);
  return (
    <form {...atribut} className="kartu flex flex-col gap-[16px]">
      {hasil.pesan && <Spanduk jenis="galat">{hasil.pesan}</Spanduk>}
      {/* Area teks, bukan input: Enter tidak boleh ikut menekan tombol Setujui. */}
      <AreaTeks
        id={idCatatan} name="catatan" label="Catatan (wajib jika ditolak)" placeholder={placeholder}
        bantuan={bantuan} galat={galat.catatan}
      />
      <div className="flex flex-wrap gap-[12px]">
        <Tombol tipe="setuju" name="keputusan" value="setujui" disabled={menunggu}>
          {labelSetuju}
        </Tombol>
        <Tombol tipe="bahaya" name="keputusan" value="tolak" disabled={menunggu}>
          Tolak
        </Tombol>
      </div>
      {penjelasan && <p className="teks-kecil text-teks-2">{penjelasan}</p>}
    </form>
  );
}
