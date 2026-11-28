"use client";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import Orb from "@/components/orb";

const features = [
  ["Global intelligence", "Discover, compare, and qualify suppliers with Firecrawl-powered research."],
  ["Autonomous communication", "Negotiate, follow up, and resolve incidents with ElevenLabs voice agents."],
  ["Financial execution", "Settle and verify USDC transactions on Solana with controlled permissions."],
  ["Task orchestration", "Decompose objectives into tracked tasks with dependencies and approvals."],
  ["Tenant isolation", "Enterprise workspaces with roles, invitations, and audit trails."],
  ["Knowledge RAG", "Business facts are synced automatically and retrieved by agents."],
];

const steps = [
  ["Describe the outcome", "Tell MAKO what your business needs in natural language."],
  ["Agents plan and execute", "The chief agent decomposes work and coordinates specialists."],
  ["Review and approve", "Inspect evidence, offers, risks, and approve consequential actions."],
  ["Settle and track", "Execute authorized payments and monitor operations to completion."],
];

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-black text-white">
      <header className="sticky top-0 z-30 border-b border-white/8 bg-black/70 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <Image src="/assets/mako-logo.png" alt="MAKO" width={30} height={30} className="rounded" />
            <span className="text-sm font-semibold tracking-tight">MAKO</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/app" className="rounded-lg border border-white/15 px-4 py-2 text-sm text-white/75 transition hover:bg-white/5 hover:text-white">
              Open app
            </Link>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-6 py-24 text-center">
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <Orb />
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
        </motion.div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-6 pb-20 md:grid-cols-2 lg:grid-cols-3">
        {features.map(([title, text], index) => (
          <motion.div
            key={title}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.35, delay: index * 0.05 }}
            className="rounded-2xl border border-white/10 bg-white/[0.03] p-6"
          >
            <h2 className="text-sm font-medium">{title}</h2>
            <p className="mt-2 text-sm leading-6 text-white/50">{text}</p>
          </motion.div>
        ))}
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="rounded-3xl border border-white/10 bg-white/[0.025] p-8 md:p-12">
          <h2 className="text-2xl font-semibold tracking-tight">From intent to execution</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-4">
            {steps.map(([title, text], index) => (
              <div key={title} className="relative">
                <div className="mb-3 text-xs text-white/35">0{index + 1}</div>
                <h3 className="text-sm font-medium">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-white/50">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="rounded-3xl border border-blue-400/20 bg-blue-500/[0.06] p-8 text-center md:p-12">
          <h2 className="text-2xl font-semibold tracking-tight">Run MAKO today</h2>
          <p className="mx-auto mt-3 max-w-xl text-white/60">
            Create a workspace, delegate an objective, and let agents research, negotiate, and execute.
          </p>
          <Link href="/app/new-task" className="mt-8 inline-flex rounded-xl bg-white px-6 py-3 text-sm font-medium text-black transition hover:bg-white/90">
            Start with a task
          </Link>
        </div>
      </section>

      <footer className="border-t border-white/10 px-6 py-8 text-center text-xs text-white/35">
        MAKO · Autonomous Commerce & Supply Chain
      </footer>
    </main>
  );
}