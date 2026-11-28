import Image from "next/image";
import Link from "next/link";

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-black text-white">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-3">
          <Image src="/assets/mako-logo.png" alt="MAKO" width={34} height={34} className="rounded" />
          <span className="text-sm font-semibold tracking-tight">MAKO</span>
        </div>
        <Link href="/app" className="rounded-lg border border-white/15 px-4 py-2 text-sm text-white/80 transition hover:bg-white/5 hover:text-white">
          Open app
        </Link>
      </header>

      <section className="mx-auto max-w-6xl px-6 py-24 text-center">
        <div className="mx-auto mb-8 h-24 w-24 overflow-hidden rounded-full bg-[radial-gradient(circle_at_30%_20%,#93c5fd,#3b82f6_46%,#1e3a8a_88%)] shadow-[0_0_80px_rgba(59,130,246,0.35)]" />
        <h1 className="text-5xl font-semibold tracking-tight md:text-7xl">MAKO</h1>
        <p className="mt-4 text-xl text-white/70">The Autonomous Commerce & Supply Chain Platform</p>
        <p className="mx-auto mt-6 max-w-2xl text-white/50">
          From business intent to autonomous execution. Delegate complex sourcing, negotiation, logistics, and settlement to AI agents.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link href="/app" className="rounded-xl bg-white px-6 py-3 text-sm font-medium text-black transition hover:bg-white/90">
            Open app
          </Link>
          <Link href="/app/new-task" className="rounded-xl border border-white/15 px-6 py-3 text-sm text-white/80 transition hover:bg-white/5 hover:text-white">
            New task
          </Link>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-6 pb-24 md:grid-cols-3">
        {[
          ["Global intelligence", "Discover and compare suppliers with Firecrawl-powered research."],
          ["Autonomous communication", "Negotiate and follow up with ElevenLabs voice agents."],
          ["Financial execution", "Settle and verify transactions on Solana."],
        ].map(([title, text]) => (
          <div key={title} className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <h2 className="text-sm font-medium">{title}</h2>
            <p className="mt-2 text-sm text-white/50">{text}</p>
          </div>
        ))}
      </section>
    </main>
  );
}