import type { ComponentProps } from "react";
import Link from "next/link";

/** Tautan tanpa prefetch: satu halaman daftar berisi puluhan tautan, dan semua halaman dibaca langsung dari basis data. */
export function Tautan(props: ComponentProps<typeof Link>) {
  return <Link prefetch={false} {...props} />;
}
