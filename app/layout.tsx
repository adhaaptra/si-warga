import type { Metadata } from "next";
import { Barlow_Condensed, IBM_Plex_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--fon-jakarta" });
const plexMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--fon-plex-mono" });
const barlow = Barlow_Condensed({ subsets: ["latin"], weight: "700", variable: "--fon-barlow" });

export const metadata: Metadata = {
  title: { default: "SI Warga", template: "%s – SI Warga" },
  description: "Sistem Informasi Pengelolaan Data Penduduk Tingkat RT (data dummy)",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${jakarta.variable} ${plexMono.variable} ${barlow.variable}`}>
      <body>{children}</body>
    </html>
  );
}
