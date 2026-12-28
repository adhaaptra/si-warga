import type { ComponentProps, ReactNode } from "react";
import { Check, ChevronDown } from "lucide-react";

/** Yang dimiliki semua jenis isian: label di atas, bantuan atau galat di bawah. */
export interface DasarIsian {
  id: string;
  label: string;
  bantuan?: string;
  galat?: string;
  className?: string;
}

export const atributIsian = ({ id, bantuan, galat }: DasarIsian) => ({
  id,
  "aria-invalid": galat ? true : undefined,
  "aria-describedby": galat || bantuan ? `${id}-g` : undefined,
});

function Keterangan({ id, bantuan, galat }: DasarIsian) {
  if (!galat && !bantuan) return null;
  return (
    <p id={`${id}-g`} className={`teks-kecil ${galat ? "text-tolak" : "text-teks-3"}`}>
      {galat ?? bantuan}
    </p>
  );
}

export function Bungkus({ children, ...dasar }: DasarIsian & { children: ReactNode }) {
  return (
    <div className={`flex min-w-0 flex-col gap-[6px] ${dasar.className ?? ""}`}>
      <label htmlFor={dasar.id} className="teks-label text-teks-2">
        {dasar.label}
      </label>
      {children}
      <Keterangan {...dasar} />
    </div>
  );
}

interface IsianProps extends Omit<ComponentProps<"input">, "id" | "className">, DasarIsian {
  /** Tombol kecil di dalam kotak, sisi kanan. */
  akhiran?: ReactNode;
}

export function Isian({ id, label, bantuan, galat, className, akhiran, ...sisa }: IsianProps) {
  const dasar = { id, label, bantuan, galat, className };
  return (
    <Bungkus {...dasar}>
      <div className="relative">
        <input {...sisa} {...atributIsian(dasar)} className={`kotak-isian ${akhiran ? "pr-[48px]" : ""}`} />
        {akhiran && <div className="absolute inset-y-0 right-[8px] flex items-center">{akhiran}</div>}
      </div>
    </Bungkus>
  );
}

/** Satu baris yang memanjang mengikuti isinya. */
export function AreaTeks({
  id, label, bantuan, galat, className, ...sisa
}: Omit<ComponentProps<"textarea">, "id" | "className"> & DasarIsian) {
  const dasar = { id, label, bantuan, galat, className };
  return (
    <Bungkus {...dasar}>
      <textarea rows={1} {...sisa} {...atributIsian(dasar)} className="kotak-isian field-sizing-content resize-y" />
    </Bungkus>
  );
}

/** Nilai saja, atau pasangan [nilai, teks]. */
export type OpsiPilih = string | readonly [string, string];

export interface KotakPilihProps extends ComponentProps<"select"> {
  opsi: readonly OpsiPilih[];
  /** Teks pilihan pertama yang bernilai kosong. */
  kosong?: string;
}

export function KotakPilih({ opsi, kosong, ...sisa }: KotakPilihProps) {
  return (
    <div className="relative">
      <select {...sisa} className="kotak-isian cursor-pointer appearance-none pr-[40px] text-ellipsis">
        {kosong && <option value="">{kosong}</option>}
        {opsi.map((o) => {
          const [nilai, teks] = typeof o === "string" ? [o, o] : o;
          return (
            <option key={nilai} value={nilai}>
              {teks}
            </option>
          );
        })}
      </select>
      <ChevronDown size={18} aria-hidden className="pointer-events-none absolute top-[13px] right-[14px] text-teks-2" />
    </div>
  );
}

export function Pilihan({
  id, label, bantuan, galat, className, ...sisa
}: Omit<KotakPilihProps, "id" | "className"> & DasarIsian) {
  const dasar = { id, label, bantuan, galat, className };
  return (
    <Bungkus {...dasar}>
      <KotakPilih {...sisa} {...atributIsian(dasar)} />
    </Bungkus>
  );
}

interface PilihanTombolProps extends DasarIsian {
  name: string;
  opsi: readonly (readonly [string, string])[];
  awal?: string;
}

/** Pilihan tunggal berbentuk tombol berdampingan. */
export function PilihanTombol({ name, opsi, awal, ...dasar }: PilihanTombolProps) {
  const { "aria-invalid": salah, "aria-describedby": keterangan } = atributIsian(dasar);
  return (
    <fieldset className={`flex flex-col gap-[6px] ${dasar.className ?? ""}`}>
      <legend className="teks-label mb-[6px] text-teks-2">{dasar.label}</legend>
      <div className="flex flex-wrap gap-[10px]">
        {opsi.map(([nilai, teks]) => (
          <label
            key={nilai}
            className="relative flex cursor-pointer items-center gap-[8px] rounded-[8px] border border-garis-kuat bg-permukaan px-[16px] py-[10px] has-checked:border-hijau-buku has-checked:bg-hijau-muda has-checked:font-semibold has-checked:shadow-[inset_0_0_0_1px_var(--color-hijau-buku)] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-hijau-buku has-data-salah:border-tolak"
          >
            <input
              type="radio" id={`${dasar.id}-${nilai}`} name={name} value={nilai} defaultChecked={nilai === awal}
              data-salah={salah} aria-describedby={keterangan}
              className="peer absolute inset-0 cursor-pointer appearance-none opacity-0"
            />
            <Check size={16} aria-hidden className="hidden text-hijau-buku peer-checked:block" />
            {teks}
          </label>
        ))}
      </div>
      <Keterangan {...dasar} />
    </fieldset>
  );
}
