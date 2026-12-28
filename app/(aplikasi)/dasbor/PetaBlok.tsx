"use client";

import { useState, type ReactNode } from "react";
import { House, MapPin } from "lucide-react";
import { Tautan } from "@/components/ui/Tautan";
import { kelasTombol } from "@/components/ui/Tombol";
import type { Peran } from "@/lib/konstanta";
import { keadaanRumah, type KeadaanRumah, type KKPeta, type RumahPeta } from "@/lib/peta";

const GAYA_PETAK: Readonly<Record<KeadaanRumah | "dipilih", string>> = {
  dipilih: "border-hijau-buku bg-hijau-buku text-teks-terang",
  menunggu: "border-tunggu bg-tunggu-muda text-tunggu shadow-[inset_0_0_0_1px_var(--color-tunggu)]",
  pengajuan: "border-ajuan bg-ajuan-muda text-ajuan shadow-[inset_0_0_0_1px_var(--color-ajuan)]",
  nonaktif: "border-dashed border-nonaktif bg-nonaktif-muda text-nonaktif",
  biasa: "border-garis-kuat bg-permukaan text-teks-2 hover:border-hijau-buku",
};

const LEGENDA = [
  ["dipilih", "Rumah terpilih"],
  ["menunggu", "Menunggu verifikasi"],
  ["pengajuan", "Pengajuan perbaikan"],
  ["nonaktif", "KK nonaktif"],
] as const;

const KETERANGAN: Readonly<Record<KeadaanRumah, string | undefined>> = {
  menunggu: "Menunggu verifikasi",
  pengajuan: "Pengajuan perbaikan",
  nonaktif: "KK nonaktif",
  biasa: undefined,
};

interface PetaBlokProps {
  rumah: readonly RumahPeta[];
  /** Jumlah KK yang alamatnya di luar Blok A–F. */
  luar: number;
  /** Alamat rumah yang terpilih sejak awal. */
  awal?: string;
  peran: Peran;
  /** Kartu "Perlu tindakan", di atas kartu rumah terpilih. */
  children: ReactNode;
}

export function PetaBlok({ rumah, luar, awal, peran, children }: PetaBlokProps) {
  const [alamat, setAlamat] = useState(awal);
  const terpilih = rumah.find((r) => r.alamat === alamat);
  const blok = (huruf: string) => (
    <section key={huruf} className="rounded-[8px] border border-garis bg-latar p-[10px]" aria-label={`Blok ${huruf}`}>
      <h3 className="teks-label mb-[8px] text-teks-2">Blok {huruf}</h3>
      <div className="grid grid-cols-5 gap-[5px]">
        {rumah
          .filter((r) => r.blok === huruf)
          .map((r) => (
            <Petak key={r.alamat} rumah={r} dipilih={r === terpilih} onPilih={() => setAlamat(r.alamat)} />
          ))}
      </div>
    </section>
  );

  return (
    <div className="grid items-start gap-[24px] @min-[960px]/isi:grid-cols-[minmax(0,1fr)_380px]">
      <section className="kartu" aria-labelledby="judul-peta">
        <h2 id="judul-peta" className="teks-h2">Peta blok RT 07</h2>
        <p className="teks-kecil mt-[4px] text-teks-2">
          {rumah.length} rumah di enam blok. Pilih rumah untuk melihat kartu keluarganya.
          {luar > 0 && ` ${luar} KK beralamat di luar Blok A–F tidak tampil di peta.`}
        </p>
        <ul className="teks-kecil mt-[14px] mb-[16px] flex flex-wrap gap-x-[18px] gap-y-[6px] text-teks-2">
          {LEGENDA.map(([keadaan, label]) => (
            <li key={keadaan} className="flex items-center gap-[6px]">
              <span className={`h-[12px] w-[14px] rounded-[3px] border ${GAYA_PETAK[keadaan]}`} aria-hidden />
              {label}
            </li>
          ))}
        </ul>
        <div className="grid gap-[12px] rounded-[10px] bg-jalan p-[12px] @min-[520px]/isi:grid-cols-2 @min-[780px]/isi:grid-cols-3 @min-[780px]/isi:gap-x-[27px] @min-[780px]/isi:gap-y-[4px] @min-[780px]/isi:p-[16px]">
          {["A", "B", "C"].map(blok)}
          {/* Di tengah peta bila tiga kolom; di atas bila lebih sempit, supaya keenam blok tersusun rapat. */}
          <div className="order-first col-span-full flex items-center justify-between gap-[12px] px-[8px] @min-[780px]/isi:order-none">
            <span className="teks-label text-teks-3">Jl. Mekar Harmoni</span>
            <span className="teks-kecil flex items-center gap-[6px] rounded-full border border-garis-kuat bg-permukaan px-[10px] py-[5px] lebar:mr-[21px]">
              <MapPin size={14} className="text-hijau-buku" aria-hidden />
              Pos RT 07
            </span>
          </div>
          {["D", "E", "F"].map(blok)}
        </div>
      </section>
      <div className="flex min-w-0 flex-col gap-[20px]">
        {children}
        <section
          id="rumah-terpilih"
          aria-live="polite"
          aria-label="Rumah terpilih"
          className="kartu border-hijau-buku shadow-[inset_0_0_0_1px_var(--color-hijau-buku)]"
        >
          {terpilih ? (
            <>
              <div className="flex items-center gap-[10px]">
                <House size={20} className="text-hijau-buku" aria-hidden />
                <h2 className="teks-h3">{terpilih.alamat}</h2>
                <span className="teks-kecil ml-auto text-teks-3">Rumah terpilih</span>
              </div>
              {terpilih.kk.map((k, i) => (
                <RincianKK key={k.id} kk={k} ketua={peran === "Ketua RT"} bergaris={i > 0} />
              ))}
            </>
          ) : (
            <p className="text-teks-2">Pilih rumah pada peta untuk melihat kartu keluarganya.</p>
          )}
        </section>
      </div>
    </div>
  );
}

function Petak({ rumah: r, dipilih, onPilih }: { rumah: RumahPeta; dipilih: boolean; onPilih: () => void }) {
  const keadaan = keadaanRumah(r);
  const jumlah = r.kk.length > 1 ? `${r.kk.length} KK` : undefined;
  return (
    <button
      type="button"
      aria-label={r.alamat}
      title={[KETERANGAN[keadaan], jumlah].filter(Boolean).join(", ") || undefined}
      aria-pressed={dipilih}
      data-keadaan={keadaan}
      onClick={onPilih}
      className={`relative flex h-[32px] min-w-0 cursor-pointer items-center justify-center rounded-[4px] border font-mono text-[11px] lebar:h-[24px] ${GAYA_PETAK[dipilih ? "dipilih" : keadaan]}`}
    >
      {r.nomor}
      {jumlah && (
        <span className="absolute -top-[6px] -right-[4px] flex size-[14px] items-center justify-center rounded-full bg-hijau-buku-tua font-sans text-[9px] font-semibold text-teks-terang">
          {r.kk.length}
        </span>
      )}
    </button>
  );
}

/** bergaris: pemisah dari KK sebelumnya di rumah yang sama. */
function RincianKK({ kk, ketua, bergaris }: { kk: KKPeta; ketua: boolean; bergaris: boolean }) {
  const [mutasi] = kk.menunggu;
  const [pengajuan] = kk.pengajuan;
  const teks = (hal: KKPeta["menunggu"]) => hal.map((h) => h.teks).join(", ");
  const utama = ketua
    ? mutasi && { href: `/verifikasi?id=${mutasi.id}`, label: "Tinjau mutasi" }
    : pengajuan
      ? { href: `/pengajuan?id=${pengajuan.id}`, label: "Proses pengajuan" }
      : { href: "/mutasi", label: "Catat mutasi" };

  return (
    <div className={bergaris ? "mt-[16px] border-t border-garis pt-[12px]" : "mt-[10px]"}>
      <p className="teks-mono text-teks-2">KK {kk.nomor}</p>
      <dl className="mt-[10px] flex flex-col gap-[12px]">
        <Baris label="Kepala keluarga">{kk.kepala ?? "-"}</Baris>
        <Baris label="Anggota aktif">{kk.aktif} orang</Baris>
        {mutasi && <Baris label="Menunggu">{teks(kk.menunggu)}</Baris>}
        {pengajuan && <Baris label="Pengajuan">{teks(kk.pengajuan)}</Baris>}
      </dl>
      <div className="mt-[16px] flex flex-wrap gap-[10px]">
        {utama && (
          <Tautan href={utama.href} className={kelasTombol()}>
            {utama.label}
          </Tautan>
        )}
        <Tautan href={`/kk/${kk.id}`} className={kelasTombol("sekunder")}>
          Buka KK
        </Tautan>
      </div>
    </div>
  );
}

function Baris({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex justify-between gap-[16px]">
      <dt className="shrink-0 text-teks-2">{label}</dt>
      <dd className="min-w-0 text-right font-semibold break-words">{children}</dd>
    </div>
  );
}
