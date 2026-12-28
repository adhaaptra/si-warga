"use client";

import { useActionState, useState } from "react";
import { Eye } from "lucide-react";
import { masuk } from "./aksi";
import { Isian } from "@/components/ui/Isian";
import { Spanduk, type JenisSpanduk } from "@/components/ui/Spanduk";
import { Tombol } from "@/components/ui/Tombol";

interface FormMasukProps {
  pesanAwal?: { jenis: JenisSpanduk; teks: string };
}

export function FormMasuk({ pesanAwal }: FormMasukProps) {
  const [hasil, kirim, menunggu] = useActionState(masuk, {});
  const [terlihat, setTerlihat] = useState(false);
  const pesan = hasil.pesan ? { jenis: "galat" as const, teks: hasil.pesan } : pesanAwal;

  return (
    <form action={kirim} className="flex flex-col gap-[18px]" noValidate>
      {pesan && <Spanduk jenis={pesan.jenis}>{pesan.teks}</Spanduk>}
      <Isian
        id="f-user"
        name="username"
        label="Nama pengguna"
        placeholder="contoh: sekretaris.rt07"
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        defaultValue={hasil.nilai?.username}
        autoFocus
      />
      <Isian
        id="f-pass"
        name="sandi"
        label="Kata sandi"
        type={terlihat ? "text" : "password"}
        autoComplete="current-password"
        akhiran={
          <button
            type="button"
            aria-label="Tampilkan kata sandi"
            aria-pressed={terlihat}
            onClick={() => setTerlihat(!terlihat)}
            className="cursor-pointer rounded-[6px] p-[8px] text-teks-2 aria-pressed:text-hijau-buku"
          >
            <Eye size={18} aria-hidden />
          </button>
        }
      />
      <Tombol id="b-masuk" disabled={menunggu}>
        {menunggu ? "Memeriksa…" : "Masuk"}
      </Tombol>
    </form>
  );
}
