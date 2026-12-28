"use client";

import { tambahAkun } from "./aksi";
import { Isian, Pilihan } from "@/components/ui/Isian";
import { PilihCari, type OpsiCari } from "@/components/ui/PilihCari";
import { Spanduk } from "@/components/ui/Spanduk";
import { Tautan } from "@/components/ui/Tautan";
import { kelasTombol, Tombol } from "@/components/ui/Tombol";
import { useFormulir, type AksiFormulir } from "@/components/ui/useFormulir";
import { PANJANG_MAKS, PERAN } from "@/lib/konstanta";

const BANTUAN_SANDI = "Minimal 8 karakter dan memuat huruf serta angka.";

export function FormAkun({ opsiWarga }: { opsiWarga: readonly OpsiCari[] }) {
  const { hasil, galat, menunggu, atribut } = useFormulir(tambahAkun);
  return (
    <form {...atribut} id="form-akun" className="kartu flex flex-col gap-[20px]">
      {hasil.pesan && <Spanduk jenis="galat">{hasil.pesan}</Spanduk>}
      <div className="kisi-isian">
        <PilihCari
          id="f-a-warga" name="id_warga" label="Warga" className="col-span-full" opsi={opsiWarga} galat={galat.id_warga}
          bantuan="Warga berstatus Aktif, 17 tahun ke atas, yang belum punya akun."
        />
        <Isian
          id="f-a-user" name="username" label="Nama pengguna" autoComplete="off" autoCapitalize="none" spellCheck={false}
          maxLength={PANJANG_MAKS.username} bantuan="Huruf kecil, angka, atau titik; 4 sampai 40 karakter."
          galat={galat.username}
        />
        <Pilihan id="f-a-peran" name="peran" label="Peran" opsi={PERAN} defaultValue="Warga" galat={galat.peran} />
        <Isian
          id="f-a-pass" name="sandi" label="Kata sandi awal" type="password" autoComplete="new-password"
          bantuan={BANTUAN_SANDI} galat={galat.sandi}
        />
      </div>
      <TombolSimpan id="b-akun" menunggu={menunggu}>Simpan akun</TombolSimpan>
    </form>
  );
}

export function FormSandi({ aksi }: { aksi: AksiFormulir }) {
  const { hasil, galat, menunggu, atribut } = useFormulir(aksi);
  return (
    <form {...atribut} id="form-reset" className="kartu flex flex-col gap-[20px]">
      {hasil.pesan && <Spanduk jenis="galat">{hasil.pesan}</Spanduk>}
      <div className="kisi-isian">
        <Isian
          id="f-r-pass" name="sandi" label="Kata sandi baru" type="password" autoComplete="new-password"
          bantuan={`${BANTUAN_SANDI} Sampaikan langsung kepada pemilik akun.`} galat={galat.sandi}
        />
      </div>
      <TombolSimpan id="b-reset" menunggu={menunggu}>Simpan kata sandi</TombolSimpan>
    </form>
  );
}

function TombolSimpan({ id, menunggu, children }: { id: string; menunggu: boolean; children: string }) {
  return (
    <div className="flex gap-[12px]">
      <Tombol id={id} disabled={menunggu}>
        {menunggu ? "Menyimpan…" : children}
      </Tombol>
      <Tautan href="/akun" className={kelasTombol("sekunder")}>
        Batal
      </Tautan>
    </div>
  );
}
