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
    "Turn supply chain complexity into coordinated action. Plan, manage, and optimize your operations with agentic AI.",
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
      "Turn supply chain complexity into coordinated action. Plan, manage, and optimize your operations with agentic AI.",
    images: [{ url: "/assets/mako-full.png", width: 1774, height: 887, alt: "MAKO - Autonomous Commerce & Supply Chain" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "MAKO | Autonomous Commerce & Supply Chain",
    description: "Turn supply chain complexity into coordinated action. Plan, manage, and optimize your operations with agentic AI.",
    images: ["/assets/mako-full.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  icons: {
    icon: [
      { url: "/favicon.png", type: "image/png" },
      { url: "/assets/mako-logo.png", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
    shortcut: "/favicon.png",
  },
  manifest: "/manifest.json",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} scroll-smooth`}>
      <body className="min-h-screen bg-[#05070d] text-[#f2efe8] antialiased">{children}</body>
    </html>
  );
}