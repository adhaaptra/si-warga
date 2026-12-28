"use client";

import { startTransition, useEffect, useRef, type ComponentProps, type ReactNode } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { KotakPilih, type KotakPilihProps, type OpsiPilih } from "@/components/ui/Isian";
import { COOKIE_TEMPAT } from "@/lib/konstanta";

interface FormCariProps {
  aksi: (form: FormData) => Promise<void>;
  children: ReactNode;
}

/** Formulir pencarian. Lewat onSubmit, bukan prop action, supaya React tidak mengosongkannya (lihat useFormulir). */
export function FormCari({ aksi, children }: FormCariProps) {
  const kirim: ComponentProps<"form">["onSubmit"] = (e) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => aksi(data));
  };
  return (
    <form onSubmit={kirim} role="search" className="flex flex-wrap gap-[12px]">
      {children}
    </form>
  );
}

interface SaringProps extends Omit<KotakPilihProps, "defaultValue"> {
  label: string;
  nilai: string;
}

/** Tidak dipasang ulang saat nilainya berganti, supaya fokus papan ketik tidak hilang. */
function Saring({ label, nilai, ...sisa }: SaringProps) {
  const ref = useRef<HTMLSelectElement>(null);
  // Menyamakan pilihan dengan URL bila berubah dari luar, misalnya lewat tombol Kembali peramban.
  useEffect(() => {
    if (ref.current) ref.current.value = nilai;
  }, [nilai]);
  return <KotakPilih {...sisa} ref={ref} aria-label={label} defaultValue={nilai} />;
}

/** Saringan di dalam FormCari: mengubah pilihan langsung mengirim formulirnya. */
export function SaringKirim(props: SaringProps) {
  return <Saring {...props} onChange={(e) => e.currentTarget.form?.requestSubmit()} />;
}

interface SaringUrlProps {
  id: string;
  /** Nama parameter URL. */
  nama: string;
  label: string;
  nilai: string;
  opsi: readonly OpsiPilih[];
}

/** Saringan yang berdiri sendiri: pilihannya disimpan di URL dan halaman kembali ke awal. */
export function SaringUrl({ nama, ...sisa }: SaringUrlProps) {
  const router = useRouter();
  const jalur = usePathname();
  return (
    <Saring
      {...sisa}
      onChange={(e) => {
        const pilihan = e.currentTarget.value;
        router.push(pilihan ? `${jalur}?${new URLSearchParams({ [nama]: pilihan })}` : jalur);
      }}
    />
  );
}

/** Mengingat saringan dan halaman daftar, supaya tombol Kembali tidak memulai dari awal. */
export function IngatDaftar({ daftar }: { daftar: "kk" | "warga" }) {
  const kueri = useSearchParams().toString();
  useEffect(() => {
    document.cookie = `${COOKIE_TEMPAT}_${daftar}=${encodeURIComponent(kueri)}; path=/; samesite=lax`;
  }, [daftar, kueri]);
  return null;
}
