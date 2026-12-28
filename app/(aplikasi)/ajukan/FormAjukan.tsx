"use client";

import { useState } from "react";
import { kirimPengajuan } from "./aksi";
import { AreaTeks, Isian, Pilihan } from "@/components/ui/Isian";
import { Spanduk } from "@/components/ui/Spanduk";
import { Tombol } from "@/components/ui/Tombol";
import { useFormulir } from "@/components/ui/useFormulir";
import { nilaiTampil } from "@/lib/format";
import { KOLOM_PERBAIKAN, PANJANG_MAKS, STATUS_PERKAWINAN, type KolomPerbaikan } from "@/lib/konstanta";
import type { NilaiPerbaikan } from "@/lib/validasi/pengajuan";

export interface AnggotaKK {
  id: string;
  nama: string;
  nilai: NilaiPerbaikan;
}

interface FormAjukanProps {
  anggota: readonly AnggotaKK[];
  hariIni: string;
}

export function FormAjukan({ anggota, hariIni }: FormAjukanProps) {
  const { hasil, galat, menunggu, atribut } = useFormulir(kirimPengajuan);
  const [idAnggota, setIdAnggota] = useState("");
  const [kolom, setKolom] = useState<KolomPerbaikan | "">("");
  const kini = kolom && anggota.find((a) => a.id === idAnggota)?.nilai[kolom];

  const isianNilai = { id: "f-p-nilai", name: "nilai", label: "Nilai yang benar", galat: galat.nilai };
  return (
    <form {...atribut} id="form-ajukan" className="kartu flex flex-col gap-[18px]">
      {hasil.pesan && <Spanduk jenis="galat">{hasil.pesan}</Spanduk>}
      <div className="kisi-isian">
        <Pilihan
          id="f-p-anggota" name="anggota" label="Anggota" kosong="Pilih…" galat={galat.anggota}
          opsi={anggota.map((a) => [a.id, a.nama] as const)} onChange={(e) => setIdAnggota(e.currentTarget.value)}
        />
        <Pilihan
          id="f-p-kolom" name="kolom" label="Kolom yang salah" kosong="Pilih…" galat={galat.kolom}
          opsi={Object.entries(KOLOM_PERBAIKAN)} onChange={(e) => setKolom(e.currentTarget.value as KolomPerbaikan | "")}
          bantuan={kolom && kini ? `Nilai saat ini: ${nilaiTampil(kolom, kini)}` : undefined}
        />
        {/* key: isian dikosongkan setiap kolomnya berganti. */}
        {kolom === "status_perkawinan" ? (
          <Pilihan key={kolom} {...isianNilai} kosong="Pilih…" opsi={STATUS_PERKAWINAN} />
        ) : (
          <Isian
            key={kolom}
            {...isianNilai}
            {...(kolom === "tanggal_lahir" ? { type: "date", max: hariIni } : { maxLength: PANJANG_MAKS.nilai_usulan })}
          />
        )}
        <AreaTeks id="f-p-alasan" name="alasan" label="Alasan" rows={2} galat={galat.alasan} className="col-span-full" />
      </div>
      <Tombol id="b-kirim" disabled={menunggu} className="lebar:self-start">
        Kirim pengajuan
      </Tombol>
    </form>
  );
}
