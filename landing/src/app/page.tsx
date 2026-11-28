"use client";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Check, Globe2, Handshake, ShieldCheck, Sparkles, Truck, Wallet } from "lucide-react";
import Orb from "@/components/orb";

const features = [
  { title: "Global intelligence", text: "Discover, compare, and qualify suppliers with Firecrawl-powered research.", icon: Globe2 },
  { title: "Autonomous communication", text: "Negotiate, follow up, and resolve incidents with ElevenLabs voice agents.", icon: Handshake },
  { title: "Financial execution", text: "Settle and verify USDC transactions on Solana with controlled permissions.", icon: Wallet },
  { title: "Task orchestration", text: "Decompose objectives into tracked tasks with dependencies and approvals.", icon: Sparkles },
  { title: "Tenant isolation", text: "Enterprise workspaces with roles, invitations, and audit trails.", icon: ShieldCheck },
  { title: "Knowledge RAG", text: "Business facts are synced automatically and retrieved by agents.", icon: Truck },
];

const steps = [
  ["Describe the outcome", "Tell MAKO what your business needs in natural language."],
  ["Agents plan and execute", "The chief agent decomposes work and coordinates specialists."],
  ["Review and approve", "Inspect evidence, offers, risks, and approve consequential actions."],
  ["Settle and track", "Execute authorized payments and monitor operations to completion."],
];

const plans: Array<[string, string, string, string[]]> = [
  ["Start", "$79", "For teams getting started.", ["Core AI research", "Multi-source comparison", "Task workspace", "Email support"]],
  ["Plus", "$149", "For teams running procurement.", ["Everything in Start", "Advanced synthesis", "Collaboration", "Priority processing", "Priority support"]],
  ["Ultra", "$229", "For enterprise operations.", ["Everything in Plus", "Large-scale processing", "Custom workflows", "API access", "Dedicated support"]],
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
          <nav className="hidden items-center gap-6 text-sm text-white/60 md:flex">
            <a href="#features" className="transition hover:text-white">Features</a>
            <a href="#how" className="transition hover:text-white">How it works</a>
            <a href="#pricing" className="transition hover:text-white">Pricing</a>
          </nav>
          <Link href="/app" className="rounded-lg border border-white/15 px-4 py-2 text-sm text-white/80 transition hover:bg-white/5 hover:text-white">
            Open app
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-6 py-20 text-center md:py-28">
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <Orb />
          <h1 className="text-5xl font-semibold tracking-tight md:text-7xl">MAKO</h1>
          <p className="mt-4 text-xl text-white/70">Autonomous Commerce & Supply Chain</p>
          <p className="mx-auto mt-6 max-w-2xl text-white/60">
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

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="mx-auto mt-16 max-w-5xl rounded-3xl border border-white/10 bg-white/[0.03] p-3 shadow-[0_30px_120px_rgba(0,0,0,0.45)]"
        >
          <div className="rounded-2xl border border-white/8 bg-black/60 p-4">
            <div className="mb-4 flex items-center gap-2">
              <div className="h-2.5 w-2.5 rounded-full bg-red-400/70" />
              <div className="h-2.5 w-2.5 rounded-full bg-yellow-400/70" />
              <div className="h-2.5 w-2.5 rounded-full bg-green-400/70" />
            </div>
            <div className="grid gap-3 md:grid-cols-[180px_1fr]">
              <div className="rounded-xl border border-white/8 bg-white/[0.025] p-3">
                <div className="mb-3 h-2 w-20 rounded bg-white/15" />
                {["Overview", "Tasks", "Procurement", "Treasury"].map((item) => (
                  <div key={item} className="mb-2 h-8 rounded-lg bg-white/[0.035]" />
                ))}
              </div>
              <div className="space-y-3">
                <div className="grid gap-3 md:grid-cols-3">
                  {["Operations", "Tasks", "Completed"].map((item) => (
                    <div key={item} className="rounded-xl border border-white/8 bg-white/[0.025] p-4">
                      <div className="text-xs text-white/65">{item}</div>
                      <div className="mt-2 text-2xl font-semibold">12</div>
                    </div>
                  ))}
                </div>
                <div className="rounded-xl border border-white/8 bg-white/[0.025] p-4">
                  <div className="mb-3 text-xs text-white/65">Recent operations</div>
                  <div className="space-y-2">
                    {["Solar panels sourcing", "Supplier negotiation", "USDC settlement"].map((item) => (
                      <div key={item} className="flex items-center justify-between rounded-lg bg-white/[0.03] px-3 py-2 text-sm">
                        <span>{item}</span>
                        <span className="text-xs text-white/65">Active</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      <section id="features" className="mx-auto max-w-6xl px-6 py-20">
        <div className="mb-10 max-w-2xl">
          <h2 className="text-3xl font-semibold tracking-tight">Built for autonomous commerce</h2>
          <p className="mt-3 text-white/60">A complete platform for research, sourcing, negotiation, approval, and settlement.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {features.map(({ title, text, icon: Icon }, index) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.35, delay: index * 0.05 }}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-6"
            >
              <Icon size={18} className="text-blue-300" />
              <h3 className="mt-4 text-sm font-medium">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-white/60">{text}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section id="how" className="mx-auto max-w-6xl px-6 py-20">
        <div className="rounded-3xl border border-white/10 bg-white/[0.025] p-8 md:p-12">
          <h2 className="text-3xl font-semibold tracking-tight">From intent to execution</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-4">
            {steps.map(([title, text], index) => (
              <div key={title} className="relative">
                <div className="mb-3 text-xs text-white/65">0{index + 1}</div>
                <h3 className="text-sm font-medium">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-white/60">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20">
        <div className="mb-8 max-w-2xl">
          <h2 className="text-3xl font-semibold tracking-tight">Core integrations</h2>
          <p className="mt-3 text-white/60">Firecrawl, ElevenLabs, and Solana are built into the platform.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            ["Firecrawl", "Global intelligence, supplier research, crawling, and extraction."],
            ["ElevenLabs", "Autonomous voice communication and multilingual conversations."],
            ["Solana", "USDC balances, transfers, verification, and escrow workflows."],
          ].map(([title, text]) => (
            <div key={title} className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
              <h3 className="text-sm font-medium">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-white/60">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="pricing" className="mx-auto max-w-6xl px-6 py-20">
        <div className="mb-8 max-w-2xl">
          <h2 className="text-3xl font-semibold tracking-tight">Plans</h2>
          <p className="mt-3 text-white/60">Start small and scale autonomous operations.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {plans.map(([name, price, description, items]) => (
            <div key={name} className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
              <div className="text-sm font-medium">{name}</div>
              <div className="mt-3 text-3xl font-semibold">{price}</div>
              <p className="mt-2 text-sm text-white/60">{description}</p>
              <ul className="mt-6 space-y-2 text-sm text-white/65">
                {items.map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <Check size={14} className="text-blue-300" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20">
        <div className="rounded-3xl border border-blue-400/20 bg-blue-500/[0.06] p-8 text-center md:p-12">
          <h2 className="text-3xl font-semibold tracking-tight">Run MAKO today</h2>
          <p className="mx-auto mt-3 max-w-xl text-white/60">
            Create a workspace, delegate an objective, and let agents research, negotiate, and execute.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/app" className="rounded-xl bg-white px-6 py-3 text-sm font-medium text-black transition hover:bg-white/90">
              Open app
            </Link>
            <Link href="/app/new-task" className="rounded-xl border border-white/15 px-6 py-3 text-sm text-white/80 transition hover:bg-white/5 hover:text-white">
              Start with a task
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 px-6 py-8 text-center text-xs text-white/65">
        MAKO · Autonomous Commerce & Supply Chain
      </footer>
    </main>
  );
}