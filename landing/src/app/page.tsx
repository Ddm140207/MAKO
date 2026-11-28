"use client";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Check, ChevronDown, Globe2, Handshake, ShieldCheck, Sparkles, Truck, Wallet } from "lucide-react";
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

const outcomes = [
  ["Source suppliers", "Research manufacturers, compare published prices, and qualify suppliers.", "Solar · Industrial · Components"],
  ["Negotiate terms", "Contact suppliers in multiple languages and capture structured outcomes.", "Voice · Multilingual · Follow-up"],
  ["Settle securely", "Prepare authorized USDC payments or escrow settlements with verification.", "Solana · USDC · Escrow"],
];

const plans: Array<[string, string, string, string[]]> = [
  ["Start", "$79", "For teams getting started.", ["Core AI research", "Multi-source comparison", "Task workspace", "Email support"]],
  ["Plus", "$149", "For teams running procurement.", ["Everything in Start", "Advanced synthesis", "Collaboration", "Priority support"]],
  ["Ultra", "$229", "For enterprise operations.", ["Everything in Plus", "Custom workflows", "API access", "Dedicated support"]],
];

const faqs = [
  ["What is MAKO?", "MAKO is an autonomous commerce platform that turns a business objective into planned tasks, agent execution, approvals, and settlement."],
  ["Which integrations are built in?", "Firecrawl for research, ElevenLabs for voice communication, and Solana for USDC payments and verification."],
  ["Can MAKO execute payments automatically?", "Only within explicit workspace policies and approval thresholds. High-impact actions require human authorization."],
  ["Does MAKO keep an audit trail?", "Yes. Tasks, tool calls, approvals, financial events, and agent activity are recorded for review."],
];

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "MAKO",
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  description: "Autonomous commerce and supply chain platform for AI-driven sourcing, negotiation, logistics, and settlement.",
  offers: { "@type": "Offer", price: "79", priceCurrency: "USD" },
  url: "https://mako.it.com",
};

export default function LandingPage() {
  return (
    <main className="min-h-screen overflow-x-hidden bg-black text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(circle_at_50%_-10%,rgba(59,130,246,0.16),transparent_35%)]" />
      <header className="sticky top-0 z-30 border-b border-white/8 bg-black/70 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-3">
            <Image src="/assets/mako-logo.png" alt="MAKO" width={30} height={30} className="rounded" />
            <span className="text-sm font-semibold tracking-tight">MAKO</span>
          </Link>
          <nav className="hidden items-center gap-7 text-sm text-white/70 md:flex">
            <a href="#features" className="transition hover:text-white">Product</a>
            <a href="#outcomes" className="transition hover:text-white">Use cases</a>
            <a href="#integrations" className="transition hover:text-white">Integrations</a>
            <a href="#pricing" className="transition hover:text-white">Pricing</a>
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/app" className="rounded-lg border border-white/15 px-4 py-2 text-sm text-white/80 transition hover:bg-white/5 hover:text-white">
              Open app
            </Link>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 pb-20 pt-20 text-center md:pt-28">
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55 }}>
          <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs text-white/70">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
            Autonomous commerce infrastructure
          </div>
          <Orb />
          <h1 className="mx-auto max-w-4xl text-5xl font-semibold leading-[1.05] tracking-tight md:text-7xl">
            Turn business intent into <span className="text-blue-300">executed operations.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-white/70">
            MAKO plans the work, coordinates specialist agents, negotiates with suppliers, and settles authorized payments.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Link href="/app" className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-medium text-black transition hover:bg-white/90">
              Open app <ArrowRight size={15} />
            </Link>
            <Link href="/app/new-task" className="rounded-xl border border-white/15 px-6 py-3 text-sm text-white/80 transition hover:bg-white/5 hover:text-white">
              Start with a task
            </Link>
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-white/70">
            <span>Firecrawl research</span>
            <span className="h-1 w-1 rounded-full bg-white/25" />
            <span>ElevenLabs voice</span>
            <span className="h-1 w-1 rounded-full bg-white/25" />
            <span>Solana USDC</span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.15 }}
          className="mx-auto mt-16 max-w-5xl rounded-3xl border border-white/10 bg-white/[0.03] p-2 shadow-[0_40px_140px_rgba(0,0,0,0.6)] md:p-3"
        >
          <div className="rounded-2xl border border-white/8 bg-[#080b12] p-4 md:p-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="h-2.5 w-2.5 rounded-full bg-red-400/70" />
                <div className="h-2.5 w-2.5 rounded-full bg-yellow-400/70" />
                <div className="h-2.5 w-2.5 rounded-full bg-green-400/70" />
              </div>
              <div className="rounded-md border border-white/8 px-2 py-1 text-[10px] text-white/70">app.mako.it.com</div>
            </div>
            <div className="grid gap-3 md:grid-cols-[180px_1fr]">
              <div className="hidden rounded-xl border border-white/8 bg-white/[0.025] p-3 md:block">
                <div className="mb-4 flex items-center gap-2">
                  <Image src="/assets/mako-logo.png" alt="" width={18} height={18} className="rounded" />
                  <span className="text-[11px] text-white/70">MAKO</span>
                </div>
                {["New Task", "Overview", "Procurement", "Treasury"].map((item, index) => (
                  <div key={item} className={`mb-1 rounded-lg px-2 py-2 text-[11px] ${index === 0 ? "bg-white/[0.07] text-white" : "text-white/70"}`}>{item}</div>
                ))}
              </div>
              <div className="space-y-3">
                <div className="rounded-xl border border-white/8 bg-white/[0.025] p-4">
                  <div className="text-[11px] text-white/70">What do you need to get done?</div>
                  <div className="mt-2 rounded-lg border border-white/8 bg-black/30 px-3 py-3 text-left text-xs text-white/70">
                    I need 200 industrial solar panels from Asian manufacturers at the best landed cost in Costa Rica.
                  </div>
                  <div className="mt-3 flex justify-end">
                    <span className="rounded-md bg-white px-3 py-1.5 text-[10px] font-medium text-black">Delegate to MAKO</span>
                  </div>
                </div>
                <div className="grid gap-3 md:grid-cols-3">
                  {["Research suppliers", "Negotiate terms", "Settle securely"].map((item) => (
                    <div key={item} className="rounded-xl border border-white/8 bg-white/[0.025] p-3">
                      <div className="text-[10px] text-white/70">{item}</div>
                      <div className="mt-2 text-[11px] text-white/70">Running</div>
                    </div>
                  ))}
                </div>
                <div className="rounded-xl border border-white/8 bg-white/[0.025] p-4">
                  <div className="mb-2 flex items-center justify-between text-[10px] text-white/70"><span>Recent operations</span><span>View all</span></div>
                  {["Solar panels sourcing", "Supplier negotiation", "USDC settlement"].map((item) => (
                    <div key={item} className="flex items-center justify-between border-t border-white/6 py-2 text-xs">
                      <span className="text-white/70">{item}</span>
                      <span className="text-[10px] text-blue-300">Active</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      <section className="mx-auto max-w-6xl border-y border-white/8 px-6 py-12">
        <div className="grid gap-6 text-center md:grid-cols-4">
          {[["24/7", "Autonomous operations"], ["3", "Core integrations"], ["1", "Workspace to execute"], ["100%", "Auditable actions"]].map(([value, label]) => (
            <div key={label}>
              <div className="text-2xl font-semibold">{value}</div>
              <div className="mt-1 text-xs text-white/70">{label}</div>
            </div>
          ))}
        </div>
      </section>

      <section id="features" className="mx-auto max-w-6xl px-6 py-20">
        <div className="mb-10 max-w-2xl">
          <div className="text-xs uppercase tracking-widest text-white/70">The platform</div>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">One control plane for autonomous commerce.</h2>
          <p className="mt-3 text-white/70">Research, communication, execution, and settlement in a single operating system.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {features.map(({ title, text, icon: Icon }, index) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.35, delay: index * 0.05 }}
              className="group rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition hover:border-blue-400/30 hover:bg-white/[0.045]"
            >
              <Icon size={18} className="text-blue-300" />
              <h3 className="mt-4 text-sm font-medium">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-white/70">{text}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section id="outcomes" className="mx-auto max-w-6xl px-6 py-20">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-xs uppercase tracking-widest text-white/70">Use cases</div>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">Built for real commercial operations.</h2>
          </div>
          <Link href="/app/new-task" className="text-sm text-white/70 transition hover:text-white">Start a workflow</Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {outcomes.map(([title, text, tags], index) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: index * 0.06 }}
              className={`relative overflow-hidden rounded-3xl border border-white/10 p-6 ${index === 0 ? "bg-[radial-gradient(circle_at_20%_10%,rgba(59,130,246,0.35),rgba(0,0,0,0.2)_55%),#0b1020]" : index === 1 ? "bg-[radial-gradient(circle_at_20%_10%,rgba(20,184,166,0.28),rgba(0,0,0,0.2)_55%),#0b1416]" : "bg-[radial-gradient(circle_at_20%_10%,rgba(168,85,247,0.28),rgba(0,0,0,0.2)_55%),#120b1c]"}`}
            >
              <div className="text-xs text-white/70">{tags}</div>
              <h3 className="mt-6 text-lg font-medium">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-white/70">{text}</p>
              <div className="mt-8 h-24 rounded-xl border border-white/10 bg-white/[0.04]" />
            </motion.div>
          ))}
        </div>
      </section>

      <section id="integrations" className="mx-auto max-w-6xl px-6 py-20">
        <div className="rounded-3xl border border-white/10 bg-white/[0.025] p-8 md:p-12">
          <div className="grid gap-8 md:grid-cols-[1fr_1.2fr] md:items-center">
            <div>
              <div className="text-xs uppercase tracking-widest text-white/70">Integrations</div>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight">The tools behind the agents.</h2>
              <p className="mt-3 text-white/70">Provider-independent adapters with clear connection status and no fabricated execution.</p>
            </div>
            <div className="grid gap-3">
              {[
                ["Firecrawl", "Web discovery, crawling, extraction, and supplier research."],
                ["ElevenLabs", "Voice agents, multilingual calls, transcripts, and structured outcomes."],
                ["Solana", "USDC balances, transfers, verification, policies, and escrow."],
              ].map(([name, text]) => (
                <div key={name} className="rounded-xl border border-white/8 bg-white/[0.03] p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{name}</span>
                    <span className="rounded-full border border-blue-400/20 px-2 py-0.5 text-[10px] text-blue-200">Built in</span>
                  </div>
                  <p className="mt-1 text-xs text-white/70">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="how" className="mx-auto max-w-6xl px-6 py-20">
        <div className="mb-10 max-w-2xl">
          <div className="text-xs uppercase tracking-widest text-white/70">How it works</div>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">From intent to execution.</h2>
        </div>
        <div className="grid gap-6 md:grid-cols-4">
          {steps.map(([title, text], index) => (
            <div key={title} className="border-t border-white/10 pt-5">
              <div className="text-xs text-white/70">0{index + 1}</div>
              <h3 className="mt-3 text-sm font-medium">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-white/70">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="pricing" className="mx-auto max-w-6xl px-6 py-20">
        <div className="mb-8 max-w-2xl">
          <div className="text-xs uppercase tracking-widest text-white/70">Pricing</div>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">Start small. Scale operations.</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {plans.map(([name, price, description, items], index) => (
            <div key={name} className={`rounded-2xl border p-6 ${index === 1 ? "border-blue-400/30 bg-blue-500/[0.06]" : "border-white/10 bg-white/[0.03]"}`}>
              <div className="flex items-center justify-between">
                <div className="text-sm font-medium">{name}</div>
                {index === 1 && <span className="text-[10px] text-blue-200">Popular</span>}
              </div>
              <div className="mt-4 text-3xl font-semibold">{price}<span className="text-sm text-white/70">/mo</span></div>
              <p className="mt-2 text-sm text-white/70">{description}</p>
              <ul className="mt-6 space-y-2 text-sm text-white/70">
                {items.map((item) => (
                  <li key={item} className="flex items-center gap-2"><Check size={14} className="text-blue-300" />{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-6 py-20">
        <div className="mb-8">
          <div className="text-xs uppercase tracking-widest text-white/70">FAQ</div>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight">Questions, answered.</h2>
        </div>
        <div className="space-y-3">
          {faqs.map(([q, a]) => (
            <details key={q} className="group rounded-xl border border-white/10 bg-white/[0.03] p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium">
                {q}
                <ChevronDown size={15} className="text-white/70 transition group-open:rotate-180" />
              </summary>
              <p className="mt-3 text-sm leading-6 text-white/70">{a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20">
        <div className="rounded-3xl border border-blue-400/20 bg-[radial-gradient(circle_at_50%_0%,rgba(59,130,246,0.18),transparent_55%)] p-10 text-center md:p-16">
          <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">Run MAKO today.</h2>
          <p className="mx-auto mt-3 max-w-xl text-white/70">Create a workspace, delegate an objective, and let agents execute.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/app" className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-medium text-black transition hover:bg-white/90">
              Open app <ArrowRight size={15} />
            </Link>
            <Link href="/app/new-task" className="rounded-xl border border-white/15 px-6 py-3 text-sm text-white/80 transition hover:bg-white/5 hover:text-white">
              Start with a task
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 px-6 py-10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 text-xs text-white/70">
          <div className="flex items-center gap-3">
            <Image src="/assets/mako-logo.png" alt="MAKO" width={24} height={24} className="rounded" />
            <span>MAKO · Autonomous Commerce & Supply Chain</span>
          </div>
          <div className="flex gap-4">
            <Link href="/app" className="transition hover:text-white">App</Link>
            <a href="https://github.com/Ddm140207/MAKO" className="transition hover:text-white">GitHub</a>
            <a href="/llms.txt" className="transition hover:text-white">llms.txt</a>
          </div>
        </div>
      </footer>
    </main>
  );
}