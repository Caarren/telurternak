import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as SonnerToaster } from "@/components/ui/sonner";
import { Providers } from "@/lib/providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "TelurTernak — Sistem Informasi Produksi & Stok Telur Bebek",
  description:
    "Sistem informasi pendataan produksi dan stok telur bebek berbasis web. Kelola produksi harian, stok, telur keluar, riwayat, laporan, dan pengguna.",
  keywords: [
    "TelurTernak",
    "telur bebek",
    "produksi telur",
    "stok telur",
    "peternakan bebek",
    "sistem informasi",
  ],
  authors: [{ name: "TelurTernak" }],
  icons: {
    icon: "/logo.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <Providers>
          {children}
          <Toaster />
          <SonnerToaster richColors position="top-right" />
        </Providers>
      </body>
    </html>
  );
}
