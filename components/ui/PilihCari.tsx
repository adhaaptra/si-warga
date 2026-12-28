"use client";

import { useEffect, useState, type KeyboardEvent } from "react";
import { ChevronDown } from "lucide-react";
import { atributIsian, Bungkus, type DasarIsian } from "@/components/ui/Isian";

export interface OpsiCari {
  nilai: string;
  label: string;
}

interface PilihCariProps extends DasarIsian {
  name: string;
  opsi: readonly OpsiCari[];
  awal?: string;
  onPilih?: (nilai: string) => void;
}

const MAKS_TAMPIL = 50;
/** Banyaknya opsi sebelum pilihan kini yang ikut tampil saat daftar dibuka. */
const SEBELUM_PILIHAN = 5;

/** Pilihan yang bisa dicari dengan mengetik. Yang dikirim adalah nilai opsinya, bukan teks ketikan. */
export function PilihCari({ name, opsi, awal = "", onPilih, ...dasar }: PilihCariProps) {
  const { id } = dasar;
  const [dipilih, setDipilih] = useState(opsi.find((o) => o.nilai === awal));
  const [ketikan, setKetikan] = useState(dipilih?.label ?? "");
  const [terbuka, setTerbuka] = useState(false);
  const [sorot, setSorot] = useState(0);

  const kata = dipilih ? [] : ketikan.toLowerCase().split(/\s+/).filter(Boolean);
  // Dicari menurut nilai: daftar opsi dari server adalah objek baru setiap kali formulir digambar ulang.
  const posisi = opsi.findIndex((o) => o.nilai === dipilih?.nilai);
  const mulai = Math.max(0, posisi - SEBELUM_PILIHAN);
  const hasil = opsi
    .filter((o) => kata.every((k) => o.label.toLowerCase().includes(k)))
    .slice(mulai, mulai + MAKS_TAMPIL);

  useEffect(() => {
    if (terbuka) document.getElementById(`${id}-o${sorot}`)?.scrollIntoView({ block: "nearest" });
  }, [id, sorot, terbuka]);

  /** Sorotan dimulai dari pilihan kini, supaya Enter tidak menggantinya. */
  const buka = () => {
    setSorot(Math.max(0, posisi - mulai));
    setTerbuka(true);
  };

  const pilih = (o: OpsiCari) => {
    setDipilih(o);
    setKetikan(o.label);
    setTerbuka(false);
    onPilih?.(o.nilai);
  };

  const ketik = (teks: string) => {
    setKetikan(teks);
    setSorot(0);
    setTerbuka(true);
    if (!dipilih) return;
    setDipilih(undefined);
    onPilih?.("");
  };

  const tekan = (e: KeyboardEvent) => {
    if (e.key === "Escape") return setTerbuka(false);
    if (e.key === "Enter" && terbuka) {
      e.preventDefault();
      if (hasil[sorot]) pilih(hasil[sorot]);
      return;
    }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    if (!terbuka) return buka();
    const langkah = e.key === "ArrowDown" ? 1 : -1;
    setSorot((s) => Math.min(hasil.length - 1, Math.max(0, s + langkah)));
  };

  return (
    <Bungkus {...dasar}>
      <div className="relative">
        <input
          {...atributIsian(dasar)}
          role="combobox"
          aria-expanded={terbuka}
          aria-controls={`${id}-daftar`}
          aria-autocomplete="list"
          aria-activedescendant={terbuka && hasil[sorot] ? `${id}-o${sorot}` : undefined}
          autoComplete="off"
          placeholder="Pilih…"
          value={ketikan}
          onChange={(e) => ketik(e.target.value)}
          onFocus={(e) => e.currentTarget.select()} // mengetik langsung mengganti pilihan lama
          onClick={() => !terbuka && buka()}
          onKeyDown={tekan}
          onBlur={() => setTerbuka(false)}
          className="kotak-isian pr-[40px] text-ellipsis"
        />
        <ChevronDown size={18} aria-hidden className="pointer-events-none absolute top-[13px] right-[14px] text-teks-2" />
        <ul
          id={`${id}-daftar`}
          role="listbox"
          aria-label={dasar.label}
          hidden={!terbuka}
          className="absolute z-10 mt-[4px] max-h-[264px] w-full overflow-y-auto rounded-[8px] border border-garis-kuat bg-permukaan py-[4px] shadow-lg"
        >
          {terbuka &&
            hasil.map((o, i) => (
              <li
                key={o.nilai}
                id={`${id}-o${i}`}
                role="option"
                aria-selected={i === sorot}
                onMouseDown={(e) => e.preventDefault()} // supaya kotak tidak kehilangan fokus sebelum klik diproses
                onMouseEnter={() => setSorot(i)}
                onClick={() => pilih(o)}
                className="cursor-pointer px-[12px] py-[9px] aria-selected:bg-hijau-muda"
              >
                {o.label}
              </li>
            ))}
          {terbuka && !hasil.length && (
            <li role="presentation" className="px-[12px] py-[9px] text-teks-2">
              Data tidak ditemukan.
            </li>
          )}
        </ul>
      </div>
      <input type="hidden" name={name} value={dipilih?.nilai ?? ""} />
    </Bungkus>
  );
}
