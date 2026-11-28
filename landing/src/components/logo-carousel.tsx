"use client";

import Image from "next/image";

const logos = [
  { name: "Firecrawl", src: "/logos/firecrawl.svg" },
  { name: "ElevenLabs", src: "/logos/elevenlabs.svg" },
  { name: "Solana", src: "/logos/solana.svg" },
  { name: "OpenRouter", src: "/logos/openrouter.svg" },
  { name: "Whisper", src: "/logos/whisper.svg" },
  { name: "Resend", src: "/logos/resend.svg" },
  { name: "DeepSeek", src: "/logos/deepseek.svg" },
];

export default function LogoCarousel({ className = "" }: { className?: string }) {
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <div className="logo-scroll flex w-max gap-16">
        {[...logos, ...logos].map((logo, i) => (
          <div key={`${logo.name}-${i}`} className="flex h-10 items-center gap-3 opacity-70 transition hover:opacity-100">
            <Image src={logo.src} alt={logo.name} width={28} height={28} className="h-7 w-auto" unoptimized />
            <span className="text-sm font-medium text-white/80">{logo.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
