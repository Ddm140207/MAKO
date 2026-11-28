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
    "MAKO is the autonomous commerce platform that turns business intent into executed operations. AI agents research suppliers, negotiate, coordinate logistics, and settle with Solana.",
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
      "From business intent to autonomous execution. Delegate sourcing, negotiation, logistics, and settlement to AI agents.",
    images: [{ url: "/assets/mako-full.png", width: 1774, height: 887, alt: "MAKO" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "MAKO | Autonomous Commerce & Supply Chain",
    description: "From business intent to autonomous execution.",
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
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen bg-black text-white antialiased font-sans">{children}</body>
    </html>
  );
}