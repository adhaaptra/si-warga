"use client";

import { startTransition, useActionState, useEffect, useRef, type FormEvent } from "react";
import type { HasilAksi } from "@/lib/konstanta";

export type AksiFormulir = (sebelumnya: HasilAksi, form: FormData) => Promise<HasilAksi>;

/**
 * Menghubungkan formulir dengan server action. Dikirim lewat onSubmit, bukan prop action,
 * karena React mengosongkan formulir ber-prop action setiap selesai dikirim, juga saat validasi gagal.
 */
export function useFormulir(aksi: AksiFormulir) {
  const [hasil, jalankan, menunggu] = useActionState(aksi, {});
  const ref = useRef<HTMLFormElement>(null);

  // Setelah gagal, fokus pindah ke isian pertama yang salah.
  useEffect(() => {
    ref.current?.querySelector<HTMLElement>('[aria-invalid="true"], [data-salah]')?.focus();
  }, [hasil]);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter);
    startTransition(() => jalankan(data));
  };

  return { hasil, galat: hasil.galat ?? {}, menunggu, atribut: { ref, onSubmit, noValidate: true } };
}
