"use client";

import { Isian, Pilihan } from "@/components/ui/Isian";
import { Spanduk } from "@/components/ui/Spanduk";
import { Tautan } from "@/components/ui/Tautan";
import { kelasTombol, Tombol } from "@/components/ui/Tombol";
import { useFormulir, type AksiFormulir } from "@/components/ui/useFormulir";
import { PANJANG_MAKS, STATUS_KK } from "@/lib/konstanta";

interface FormKKProps {
  aksi: AksiFormulir;
  /** Tujuan tombol Batal. */
  batal: string;
  /** Kosong berarti KK baru; status hanya bisa diubah di form ubah. */
  awal?: { no_kk: string; alamat: string; nomor_rumah: string; status_kk: string };
}

export function FormKK({ aksi, batal, awal }: FormKKProps) {
  const { hasil, galat, menunggu, atribut } = useFormulir(aksi);
  return (
    <form {...atribut} id="form-kk" className="kartu flex flex-col gap-[20px]">
      {hasil.pesan && <Spanduk jenis="galat">{hasil.pesan}</Spanduk>}
      <div className="kisi-isian">
        <Isian
          id="f-nokk" name="no_kk" label="Nomor KK" placeholder="16 digit" inputMode="numeric" maxLength={16}
          autoComplete="off" defaultValue={awal?.no_kk} galat={galat.no_kk}
        />
        <Isian
          id="f-alamat" name="alamat" label="Alamat" placeholder="contoh: Blok C" maxLength={PANJANG_MAKS.alamat}
          defaultValue={awal?.alamat} galat={galat.alamat}
        />
        <Isian
          id="f-nomor" name="nomor_rumah" label="Nomor rumah" maxLength={PANJANG_MAKS.nomor_rumah}
          defaultValue={awal?.nomor_rumah} galat={galat.nomor_rumah}
        />
        {awal && (
          <Pilihan
            id="f-statuskk" name="status_kk" label="Status KK" opsi={STATUS_KK}
            defaultValue={awal.status_kk} galat={galat.status_kk}
          />
        )}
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
