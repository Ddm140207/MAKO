import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://mako.it.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "MAKO | Autonomous Commerce & Supply Chain",
    template: "%s | MAKO",
  },
  description:
    "MAKO turns sourcing intent into executed supply. AI agents research suppliers, negotiate, and settle only after a permitted approval.",
  keywords: [
    "autonomous commerce",
    "AI procurement",
    "supply chain AI",
    "supplier sourcing",
    "AI agents",
    "Firecrawl",
    "ElevenLabs",
    "Solana USDC",
    "procurement automation",
    "agentic commerce",
    "supplier negotiation",
    "landed cost",
    "USDC settlement",
    "MAKO",
  ],
  authors: [{ name: "MAKO" }],
  creator: "MAKO",
  publisher: "MAKO",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "MAKO",
    title: "MAKO | Autonomous Commerce & Supply Chain",
    description:
      "AI agents that turn sourcing intent into executed supply. Research, negotiate, and settle only after approval.",
    images: [{ url: "/assets/mako-full.png", width: 1774, height: 887, alt: "MAKO" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "MAKO | Autonomous Commerce & Supply Chain",
    description: "AI agents that turn sourcing intent into executed supply.",
    images: ["/assets/mako-full.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  icons: {
    icon: "/assets/mako-logo.png",
    apple: "/assets/mako-logo.png",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} scroll-smooth`}>
      <body className="min-h-screen bg-[#05070d] text-[#f2efe8] antialiased">{children}</body>
    </html>
  );
}