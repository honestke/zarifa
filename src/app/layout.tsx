import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap", axes: ["opsz", "SOFT"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Zarifa — Agricultural Marketplace & Business Platform, Kenya", template: "%s · Zarifa" },
  description:
    "Discover agricultural products near you, connect with farmers and suppliers, and sell your produce across Kenya on Zarifa.",
  openGraph: { siteName: "Zarifa", type: "website", locale: "en_KE" },
};

export const viewport: Viewport = { themeColor: "#1f6b3a", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-KE" className={`${inter.variable} ${fraunces.variable}`}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
