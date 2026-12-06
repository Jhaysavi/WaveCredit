import type { Metadata, Viewport } from "next";
import { Inter, Manrope } from "next/font/google";
import "./globals.css";
import { WaveCreditProvider } from "@/context/WaveCreditContext";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600", "700"],
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  weight: ["600", "700"],
});

export const metadata: Metadata = {
  title: "WaveCredit — Inteligência Financeira e Preparação para o Crédito",
  description:
    "Organize. Comprove. Descubra. Cresça. Plataforma de inteligência financeira e acesso consciente ao crédito para mulheres empreendedoras.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#7041C6",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${manrope.variable}`}>
      <body className="min-h-screen bg-surface-canvas font-sans text-ink-primary antialiased selection:bg-wave-lavender selection:text-wave-deep">
        <WaveCreditProvider>{children}</WaveCreditProvider>
      </body>
    </html>
  );
}