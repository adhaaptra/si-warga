"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { AreaTeks, Isian } from "@/components/ui/Isian";
import { MedanWarga } from "@/components/ui/MedanWarga";
import { PilihCari } from "@/components/ui/PilihCari";
import { Spanduk } from "@/components/ui/Spanduk";
import { Tautan } from "@/components/ui/Tautan";
import { kelasTombol, Tombol } from "@/components/ui/Tombol";
import { useFormulir, type AksiFormulir } from "@/components/ui/useFormulir";
import type { OpsiKK } from "@/lib/data";
import { tglPanjang } from "@/lib/format";
import type { JenisMutasi } from "@/lib/konstanta";
import type { IsianWarga } from "@/lib/validasi/warga";

export interface OpsiWargaKeluar {
  nilai: string;
  /** "Agus Setiadi · 9900********0021" */
  label: string;
  nama: string;
  nomorKK: string;
  rumah: string;
  hubungan: string;
}

export interface IsianAwalMutasi extends Partial<IsianWarga> {
  id_warga: string;
  tanggal_peristiwa: string;
  keterangan: string;
}

interface FormMutasiProps {
  aksi: AksiFormulir;
  jenis: JenisMutasi;
  opsiKK: readonly OpsiKK[];
  opsiWarga: readonly OpsiWargaKeluar[];
  hariIni: string;
  pencatat: string;
  /** Isian mutasi yang ditolak, untuk pengajuan ulang. */
  awal?: IsianAwalMutasi;
}

const TEKS = {
  Lahir: { judul: "Data kelahiran", tanggal: "Tanggal lahir", ket: "Dokumen pendukung yang sudah diperiksa" },
  Datang: { judul: "Data kedatangan", tanggal: "Tanggal datang", ket: "Asal kedatangan dan dokumen yang sudah diperiksa" },
  Pindah: { judul: "Data kepindahan", tanggal: "Tanggal pindah", ket: "Alamat tujuan dan dokumen yang sudah diperiksa" },
  Meninggal: { judul: "Data kematian", tanggal: "Tanggal meninggal", ket: "Dokumen pendukung yang sudah diperiksa" },
} as const;

export function FormMutasi({ aksi, jenis, opsiKK, opsiWarga, hariIni, pencatat, awal }: FormMutasiProps) {
  const { hasil, galat, menunggu, atribut } = useFormulir(aksi);
  const lahir = jenis === "Lahir";
  const masuk = lahir || jenis === "Datang";
  // Salinan isian yang tampil di pratinjau lembar.
  const [isi, setIsi] = useState<Partial<IsianAwalMutasi>>({
    hubungan_keluarga: lahir ? "Anak" : "",
    ...awal,
  });
  const salin = (nama: string, nilai: string) => setIsi((lama) => ({ ...lama, [nama]: nilai }));

  const kk = opsiKK.find((k) => k.nilai === isi.id_kk);
  const keluar = opsiWarga.find((w) => w.nilai === isi.id_warga);
  const lembar = masuk
    ? { nama: isi.nama_lengkap, nomorKK: kk?.nomor, rumah: kk?.rumah, hubungan: isi.hubungan_keluarga }
    : { nama: keluar?.nama, nomorKK: keluar?.nomorKK, rumah: keluar?.rumah, hubungan: keluar?.hubungan };

  const isianTanggal = (
    <Isian
      id="f-tgl" name="tanggal_peristiwa" type="date" max={hariIni}
      label={lahir ? "Tanggal lahir (tanggal peristiwa)" : TEKS[jenis].tanggal}
      defaultValue={awal?.tanggal_peristiwa} galat={galat.tanggal_peristiwa}
    />
  );

  return (
    <div className="grid items-start gap-[24px] @min-[900px]/isi:grid-cols-[minmax(0,1fr)_360px]">
      <form
        {...atribut}
        id="form-mutasi"
        className="kartu flex flex-col gap-[20px] @min-[900px]/isi:p-[28px]"
        onChange={(e: FormEvent<HTMLFormElement>) => {
          const { name, value } = e.target as HTMLInputElement;
          if (name) salin(name, value);
        }}
      >
        <h2 className="teks-h2">{TEKS[jenis].judul}</h2>
        {hasil.pesan && <Spanduk jenis="galat">{hasil.pesan}</Spanduk>}
        {jenis === "Datang" && !awal && (
          <p className="teks-kecil rounded-[8px] border border-garis bg-permukaan-2 px-[14px] py-[12px] text-teks-2">
            Jika warga datang dengan KK baru, tambahkan KK lebih dahulu melalui menu Data KK.
          </p>
        )}
        <div className="kisi-isian">
          {masuk ? (
            <>
              <MedanWarga
                awal={awal} galat={galat} opsiKK={opsiKK} hariIni={hariIni} nikBoleh={lahir}
                isianTanggal={lahir ? isianTanggal : undefined} onPilihKK={(nilai) => salin("id_kk", nilai)}
              />
              {!lahir && isianTanggal}
            </>
          ) : (
            <>
              <PilihCari
                id="f-warga" name="id_warga" label="Warga" className="col-span-full" opsi={opsiWarga} awal={awal?.id_warga}
                bantuan="Hanya warga aktif yang tidak sedang menunggu verifikasi." galat={galat.id_warga}
                onPilih={(nilai) => salin("id_warga", nilai)}
              />
              {isianTanggal}
            </>
          )}
          <AreaTeks
            id="f-ket" name="keterangan" label="Keterangan" className="col-span-full" placeholder={TEKS[jenis].ket}
            defaultValue={awal?.keterangan}
          />
        </div>
        <div className="mt-[6px] flex gap-[12px]">
          <Tombol id="b-ajukan" disabled={menunggu}>
            Ajukan ke Ketua RT
          </Tombol>
          {awal && (
            <Tautan href="/mutasi/riwayat" className={kelasTombol("sekunder")}>
              Batal
            </Tautan>
          )}
        </div>
      </form>

      <aside aria-label="Pratinjau lembar mutasi" className="flex flex-col gap-[12px]">
        <p className="teks-label text-teks-2">Pratinjau lembar mutasi</p>
        <div id="pratinjau" className="rounded-[3px] border border-garis-kuat bg-permukaan p-[23px]">
          <p className="teks-cap text-hijau-buku">Lembar mutasi · {jenis}</p>
          <p className="teks-h2 mt-[8px] min-h-[24px] break-words">{lembar.nama || "–"}</p>
          <dl className="mt-[12px]">
            <BarisLembar label="Kartu keluarga">
              <span className="teks-mono font-normal">{lembar.nomorKK || "–"}</span>
            </BarisLembar>
            <BarisLembar label="Rumah">{lembar.rumah || "–"}</BarisLembar>
            <BarisLembar label="Hubungan">{lembar.hubungan || "–"}</BarisLembar>
            <BarisLembar label={TEKS[jenis].tanggal}>
              {isi.tanggal_peristiwa ? tglPanjang(isi.tanggal_peristiwa) : "–"}
            </BarisLembar>
            <BarisLembar label="Dicatat oleh">{pencatat}</BarisLembar>
          </dl>
          <p className="teks-kecil mt-[25px] flex h-[92px] items-center justify-center rounded-[3px] border border-dashed border-garis-kuat text-teks-3">
            Tempat cap verifikasi Ketua RT
          </p>
        </div>
        <p className="teks-kecil text-teks-2">
          {masuk
            ? "Setelah diajukan, lembar ini masuk ke antrean verifikasi Ketua RT dan status warga menjadi Menunggu."
            : `Status ${lembar.nama || "warga"} tetap Aktif sampai Ketua RT menyetujui. Setelah disetujui, statusnya menjadi ${jenis}.`}
        </p>
      </aside>
    </div>
  );
}

function BarisLembar({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[120px_minmax(0,1fr)] gap-[12px] border-b border-garis py-[9px]">
      <dt className="teks-kecil text-teks-3">{label}</dt>
      <dd className="font-semibold break-words">{children}</dd>
    </div>
  );
}
