"use client";

import type { ReactNode } from "react";
import { Isian, Pilihan, PilihanTombol } from "@/components/ui/Isian";
import { PilihCari } from "@/components/ui/PilihCari";
import type { OpsiKK } from "@/lib/data";
import { HUBUNGAN_KELUARGA, PANJANG_MAKS, STATUS_PERKAWINAN } from "@/lib/konstanta";
import type { IsianWarga } from "@/lib/validasi/warga";

interface MedanWargaProps {
  awal?: Partial<IsianWarga>;
  galat: Readonly<Record<string, string>>;
  opsiKK: readonly OpsiKK[];
  hariIni: string;
  /** Warga lahir: NIK boleh kosong, dan pilihan awalnya Belum kawin serta Anak. */
  nikBoleh?: boolean;
  /** Pengganti isian tanggal lahir (mutasi lahir memakai tanggal peristiwa). */
  isianTanggal?: ReactNode;
  onPilihKK?: (nilai: string) => void;
}

const LEBAR_PENUH = "col-span-full";

/** Isian data warga, dipakai Data Warga dan mutasi Lahir/Datang. Pembungkusnya kisi dua kolom. */
export function MedanWarga({ awal = {}, galat, opsiKK, hariIni, nikBoleh, isianTanggal, onPilihKK }: MedanWargaProps) {
  return (
    <>
      <Isian
        id="f-nama" name="nama_lengkap" label="Nama lengkap" maxLength={PANJANG_MAKS.nama_lengkap}
        defaultValue={awal.nama_lengkap} galat={galat.nama_lengkap} autoComplete="off"
      />
      <Isian
        id="f-nik" name="nik" label="NIK" inputMode="numeric" maxLength={16} autoComplete="off"
        placeholder={nikBoleh ? "Isi jika sudah terbit" : "16 digit"}
        bantuan={nikBoleh ? "Boleh kosong untuk warga lahir yang NIK-nya belum terbit." : undefined}
        defaultValue={awal.nik} galat={galat.nik}
      />
      <PilihCari
        id="f-kk" name="id_kk" label="Kartu keluarga" className={LEBAR_PENUH} opsi={opsiKK} awal={awal.id_kk}
        bantuan="Ketik nomor KK, blok rumah, atau nama kepala keluarga." galat={galat.id_kk} onPilih={onPilihKK}
      />
      <PilihanTombol
        id="f-jk" name="jenis_kelamin" label="Jenis kelamin" className={LEBAR_PENUH}
        opsi={[["L", "Laki-laki"], ["P", "Perempuan"]]} awal={awal.jenis_kelamin} galat={galat.jenis_kelamin}
      />
      <Isian
        id="f-tempat" name="tempat_lahir" label="Tempat lahir" maxLength={PANJANG_MAKS.tempat_lahir}
        defaultValue={awal.tempat_lahir} galat={galat.tempat_lahir}
      />
      {isianTanggal ?? (
        <Isian
          id="f-lahir" name="tanggal_lahir" label="Tanggal lahir" type="date" max={hariIni}
          defaultValue={awal.tanggal_lahir} galat={galat.tanggal_lahir}
        />
      )}
      <Pilihan
        id="f-kawin" name="status_perkawinan" label="Status perkawinan" opsi={STATUS_PERKAWINAN} kosong="Pilih…"
        defaultValue={awal.status_perkawinan ?? (nikBoleh ? "Belum kawin" : "")} galat={galat.status_perkawinan}
      />
      <Pilihan
        id="f-hub" name="hubungan_keluarga" label="Hubungan keluarga" opsi={HUBUNGAN_KELUARGA} kosong="Pilih…"
        defaultValue={awal.hubungan_keluarga ?? (nikBoleh ? "Anak" : "")} galat={galat.hubungan_keluarga}
      />
      <Isian
        id="f-kerja" name="pekerjaan" label="Pekerjaan" bantuan="Boleh kosong." maxLength={PANJANG_MAKS.pekerjaan}
        defaultValue={awal.pekerjaan} galat={galat.pekerjaan}
      />
      <Isian
        id="f-hp" name="no_hp" label="Nomor HP" bantuan="Boleh kosong." inputMode="tel" maxLength={PANJANG_MAKS.no_hp}
        defaultValue={awal.no_hp} galat={galat.no_hp}
      />
    </>
  );
}
