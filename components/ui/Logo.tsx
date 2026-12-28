/** Logo SI Warga: rumah dengan jendela empat panel; panel kanan atas menyala. Sumber: referensi/logo/. */
const RUMAH =
  "M21.6 6.6a4 4 0 0 1 4.8 0l14 10.5a4 4 0 0 1 1.6 3.2V39a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4V20.3a4 4 0 0 1 1.6-3.2z";
const JENDELA = [
  [16, 21],
  [25, 21],
  [16, 30],
  [25, 30],
] as const;

const WARNA = {
  gelap: { rumah: "var(--color-hijau-muda)", panel: "var(--color-hijau-buku)", lampu: "var(--color-lampu)" },
  terang: { rumah: "var(--color-hijau-buku)", panel: "var(--color-latar)", lampu: "var(--color-lampu-tua)" },
} as const;

/** Selalu tampil di samping tulisan "SI Warga", jadi disembunyikan dari pembaca layar. */
export function Logo({
  latar = "gelap",
  ukuran = 28,
  className = "",
}: {
  latar?: keyof typeof WARNA;
  ukuran?: number;
  className?: string;
}) {
  const w = WARNA[latar];
  return (
    <svg
      width={ukuran}
      height={ukuran}
      viewBox="0 0 48 48"
      aria-hidden
      focusable="false"
      className={`shrink-0 ${className}`}
    >
      <path d={RUMAH} fill={w.rumah} />
      {JENDELA.map(([x, y], i) => (
        <rect key={i} x={x} y={y} width={7} height={7} rx={1.5} fill={i === 1 ? w.lampu : w.panel} />
      ))}
    </svg>
  );
}
