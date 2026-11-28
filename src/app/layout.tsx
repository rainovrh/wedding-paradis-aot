import type { Metadata } from "next";
import {
  Cinzel,
  Cormorant_Garamond,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from "next/font/google";
import { MotionProvider } from "@/components/providers/MotionProvider";
import "./globals.css";

const cormorantGaramond = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-crest",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ),
  title: {
    default: "Eren Yeager & Mikasa Ackerman — Undangan Pernikahan Digital",
    template: "%s | Eren & Mikasa — Paradis Wedding",
  },
  description:
    "Surat undangan resmi dari balik Dinding Rose. Dengan penuh hormat kami mengundang Anda untuk menjadi saksi persatuan suci Eren Yeager dan Mikasa Ackerman di Distrik Mitras.",
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "Paradis Editorial Elegance — Eren & Mikasa",
    title: "Eren Yeager & Mikasa Ackerman — The Sacred Vow",
    description:
      "Sabtu, 19 Desember 2026 di Distrik Mitras. Buka segel undangan digital interaktif untuk melihat detail prosesi, kisah perjalanan, dan konfirmasi kehadiran.",
    images: [
      {
        url: "/images/og-cover.jpg",
        width: 1200,
        height: 630,
        alt: "Undangan Pernikahan Eren Yeager & Mikasa Ackerman",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Eren Yeager & Mikasa Ackerman — Undangan Pernikahan Digital",
    description:
      "Surat undangan resmi dari balik Dinding Rose. Sabtu, 19 Desember 2026 di Distrik Mitras.",
    images: ["/images/og-cover.jpg"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${cormorantGaramond.variable} ${cinzel.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-obsidian text-on-dark font-sans selection:bg-brass/30 selection:text-on-dark">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
