"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ChevronDown, Menu, Search, X } from "lucide-react";
import DotMeshText from "@/components/dot-mesh-text";
import AppMockup from "@/components/app-mockup";
import OceanFloor from "@/components/ocean-floor";
import LogoCarousel from "@/components/logo-carousel";
import UiverseCard from "@/components/uiverse-card";

const nav = [
  {
    label: "Platform",
    links: [
      ["Research", "#platform"],
      ["Negotiation", "#work"],
      ["Approvals", "#security"],
      ["Settlement", "/app/treasury"],
    ],
  },
  {
    label: "Solutions",
    links: [
      ["Supplier sourcing", "#work"],
      ["Voice follow-up", "#work"],
      ["Landed cost", "#difference"],
      ["Controlled payment", "#security"],
    ],
  },
  {
    label: "Product",
    links: [
      ["New task", "/app/new-task"],
      ["Procurement", "/app/procurement"],
      ["Operations", "/app/operations"],
      ["Audit", "/app/audit"],
    ],
  },
  {
    label: "Company",
    links: [
      ["Open Demo", "/app"],
      ["GitHub", "https://github.com/Ddm140207/MAKO"],
      ["llms.txt", "/llms.txt"],
    ],
  },
];

const examples: { view: "new-task" | "operations" | "procurement" | "treasury"; kicker: string; title: string }[] = [
  { view: "new-task", kicker: "New task", title: "Describe the outcome. MAKO plans the work." },
  { view: "operations", kicker: "Operations", title: "Track every operation from intent to settlement." },
  { view: "procurement", kicker: "Procurement", title: "Qualify suppliers before money moves." },
  { view: "treasury", kicker: "Treasury", title: "Settle USDC only after approval." },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "MAKO",
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  description: "MAKO turns sourcing intent into executed supply. AI agents research suppliers, negotiate, and settle only after approval.",
  url: "https://mako.it.com",
  offers: { "@type": "Offer", price: "79", priceCurrency: "USD" },
};

export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false);

  const [mobile, setMobile] = useState(false);
  const [openMobileGroup, setOpenMobileGroup] = useState<string | null>(null);

  const [slide, setSlide] = useState(0);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const lightHeader = scrolled || mobile;

  return (
    <main className="text-[#f2efe8]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-white focus:px-3 focus:py-2 focus:text-black">
        Skip to content
      </a>

      <header className="fixed inset-x-0 top-4 z-40 px-4 md:px-6">
        <div
          className={`mx-auto flex h-[64px] max-w-[1280px] items-center justify-between gap-4 rounded-2xl border border-white/15 bg-white/[0.06] px-5 backdrop-blur-xl transition-colors duration-300 md:px-6 ${
            lightHeader ? "bg-white/[0.08] shadow-[0_8px_32px_rgba(0,0,0,0.25)]" : ""
          }`}
        >
          <Link href="/" className="flex items-center gap-2.5" aria-label="MAKO home">
            <Image src="/assets/mako-logo.png" alt="" width={52} height={26} className="rounded-md h-6 w-auto" />
            <span className="text-[15px] font-semibold tracking-tight">MAKO</span>
          </Link>

          {!mobile && (
            <div className="hidden flex-1 items-center justify-center lg:flex">
              <button onClick={() => setSearchOpen(true)} className="flex w-full max-w-md items-center gap-2 rounded-full border border-white/12 bg-white/5 px-4 py-2 text-sm text-white/70 transition hover:bg-white/8">
                <Search size={14} />
                <span>Search the platform</span>
                <span className="ml-auto rounded border border-white/15 px-1.5 py-0.5 text-[10px]">⌘K</span>
              </button>
            </div>
          )}

          <div className="flex items-center gap-2">
            <Link href="/app" className="hidden rounded-full px-3 py-2 text-sm text-white/80 sm:inline">
              Login
            </Link>
            <Link href="/app" className="rounded-full bg-white px-4 py-2 text-sm font-medium text-[#05070d]">
              Open Demo
            </Link>
            <button className="rounded-full p-2" aria-label={mobile ? "Close menu" : "Open menu"} onClick={() => setMobile((v) => !v)}>
              {mobile ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
        <AnimatePresence>
          {mobile && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="mx-auto mt-2 max-w-[1280px] overflow-hidden rounded-2xl border border-white/10 bg-[#0b1018]/95 backdrop-blur-xl"
            >
              <div className="px-5 py-4">
                <button onClick={() => { setMobile(false); setSearchOpen(true); }} className="mb-4 flex w-full items-center gap-2 rounded-full border border-white/12 bg-white/5 px-4 py-2 text-sm text-white/70">
                  <Search size={14} /> Search
                </button>
                {nav.map((item) => {
                  const isOpen = openMobileGroup === item.label;
                  return (
                    <div key={item.label} className="border-b border-white/8 last:border-b-0">
                      <button
                        className="flex w-full items-center justify-between py-3 text-sm text-white/90"
                        onClick={() => setOpenMobileGroup(isOpen ? null : item.label)}
                      >
                        <span className="font-medium">{item.label}</span>
                        <motion.span animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.2 }}>
                          <ChevronDown size={14} />
                        </motion.span>
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.25, ease: "easeOut" }}
                            className="overflow-hidden"
                          >
                            <div className="grid gap-1 pb-3 pl-2">
                              {item.links.map(([label, href]) => (
                                <Link
                                  key={label}
                                  href={href}
                                  onClick={() => setMobile(false)}
                                  className="rounded-lg px-3 py-2 text-sm text-white/70 transition hover:bg-white/8 hover:text-white"
                                >
                                  {label}
                                </Link>
                              ))}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <section id="content" className="relative min-h-[100svh] overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(37,99,235,0.18),transparent_60%)]" />
        <div className="relative mx-auto flex min-h-[100svh] max-w-[1280px] flex-col justify-center px-5 pb-16 pt-28 md:px-8">
          <div className="mx-auto max-w-[1100px] text-center">
            <DotMeshText className="mb-8" />
            <h1 className="sr-only">MAKO — Turn supply chain complexity into coordinated action.</h1>
            <p className="mx-auto max-w-[72ch] text-lg leading-7 text-white/70 md:text-xl">
              Turn supply chain complexity into coordinated action. Plan, manage, and optimize your operations with agentic AI.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="#platform" className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-medium text-black transition hover:bg-white/90">
                Explore the platform <ArrowRight size={15} />
              </Link>
              <Link href="/app" className="rounded-full border border-white/25 px-5 py-3 text-sm text-white transition hover:bg-white/8">
                Open Demo
              </Link>
            </div>
          </div>
          <div className="mt-12 mx-auto w-full max-w-[900px]">
            <AppMockup view="new-task" className="shadow-[0_40px_120px_rgba(0,0,0,0.6)]" />
          </div>
        </div>
      </section>

      <section aria-label="Integrations" className="border-b border-white/8 py-10">
        <LogoCarousel />
      </section>

      <section id="difference" className="mx-auto max-w-[1280px] px-5 py-24 md:px-8 md:py-32">
        <p className="text-xs uppercase tracking-[0.18em] text-white/70">The difference</p>
        <h2 className="mt-4 max-w-[16ch] text-4xl font-medium leading-[1.02] tracking-[-0.04em] md:text-6xl">
          Why operators run commercial work through MAKO.
        </h2>
        <div className="mt-14 grid gap-5 lg:grid-cols-3">
          {[
            ["1. Anyone can start an operation.", "The person closest to the buy writes the outcome. MAKO turns it into tracked work.", <BuilderVisual key="b" />],
            ["2. The file gets sharper as agents work.", "Research, calls, and offers land in one operation. Nothing is marked done without evidence.", <FlywheelVisual key="f" />],
            ["3. Money waits for permission.", "USDC moves only inside workspace policy, after the right person approves.", <ApprovalVisual key="a" />],
          ].map(([title, text, visual]) => (
            <article key={title as string} className="overflow-hidden rounded-[28px] border border-white/10 bg-white/[0.03]">
              {visual}
              <div className="p-7">
                <h3 className="text-[22px] font-medium tracking-[-0.03em]">{title as string}</h3>
                <p className="mt-3 text-[15px] leading-7 text-white/70">{text as string}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="platform" className="mx-auto max-w-[1280px] px-5 pb-8 md:px-8">
        <div className="grid items-end gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-white/70">The platform</p>
            <h2 className="mt-4 max-w-[14ch] text-4xl font-medium leading-[1.02] tracking-[-0.04em] md:text-6xl">
              One workspace across the commercial lifecycle.
            </h2>
          </div>
          <p className="max-w-md text-lg leading-8 text-white/70">
            Research, voice, approvals, and settlement stay connected. A reliable operation starts as a prompt.
          </p>
        </div>
        <div className="mt-12">
          <AppMockup view="new-task" />
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-5">
          {[
            ["discover", "Discover", "Find and qualify suppliers worldwide."],
            ["qualify", "Qualify", "Score manufacturers before contact."],
            ["negotiate", "Negotiate", "Voice calls and structured offers."],
            ["approve", "Approve", "Human sign-off on consequential actions."],
            ["settle", "Settle", "USDC transfer only after approval."],
          ].map(([slug, step, desc], index) => (
            <UiverseCard key={step} title={`0${index + 1} · ${step}`} subtitle={desc} href={`/platform/${slug}`} />
          ))}
        </div>
      </section>

      <section id="work" className="mx-auto max-w-[1280px] px-5 py-24 md:px-8 md:py-28">
        <div className="flex items-end justify-between gap-6">
          <h2 className="max-w-[12ch] text-4xl font-medium tracking-[-0.04em] md:text-5xl">Operations, not slogans.</h2>
          <div className="hidden gap-2 sm:flex">
            <button aria-label="Previous example" onClick={() => setSlide((v) => (v + examples.length - 1) % examples.length)} className="grid h-11 w-11 place-items-center rounded-full border border-white/15 text-white">
              <ArrowRight size={16} className="rotate-180" />
            </button>
            <button aria-label="Next example" onClick={() => setSlide((v) => (v + 1) % examples.length)} className="grid h-11 w-11 place-items-center rounded-full border border-white/15 text-white">
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
        <div className="mt-10 overflow-hidden">
          <div className="flex gap-4 transition-transform duration-500" style={{ transform: `translateX(-${slide * 52}%)` }}>
            {examples.map((item) => (
              <div key={item.title} className="w-[86%] shrink-0 md:w-[46%]">
                <AppMockup view={item.view} />
                <div className="mt-4 px-1">
                  <div className="text-xs uppercase tracking-[0.16em] text-white/70">{item.kicker}</div>
                  <p className="mt-2 text-lg font-medium tracking-[-0.02em]">{item.title}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1280px] items-center gap-10 px-5 pb-24 md:px-8 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="relative h-[520px] overflow-hidden rounded-[32px] border border-white/10">
          <Image src="/visuals/port.png" alt="Container port at dusk" fill className="object-cover" />
        </div>
        <blockquote>
          <p className="text-3xl font-medium leading-snug tracking-[-0.035em] md:text-[40px]">
            “A completed payment is not a story the model tells. It is a signature the workspace can show.”
          </p>
          <footer className="mt-8 flex items-center gap-3 text-sm text-white/70">
            <Image src="/assets/mako-logo.png" alt="" width={72} height={36} className="rounded-full h-9 w-auto" />
            <span>MAKO · Operating principle</span>
          </footer>
        </blockquote>
      </section>

      <section id="security" className="border-y border-white/8 bg-[#050b1a]/60 backdrop-blur-sm">
        <div className="mx-auto max-w-[1280px] px-5 py-24 md:px-8">
          <h2 className="max-w-[12ch] text-4xl font-medium tracking-[-0.04em] md:text-6xl">Permissioned by design.</h2>
          <p className="mt-5 max-w-xl text-lg leading-8 text-white/70">
            Workspaces, roles, and approvals stay in the path of every consequential action. If a provider is not connected, MAKO says so.
          </p>
          <div className="mt-12 grid gap-4 md:grid-cols-3 lg:grid-cols-6">
            {[
              ["workspaces", "Workspaces", "Tenant isolation per organization."],
              ["roles", "Roles", "RBAC for every action."],
              ["approvals", "Approvals", "Human sign-off before money moves."],
              ["audit-trail", "Audit trail", "Every tool call recorded."],
              ["escrow", "Escrow", "Funds held until conditions met."],
              ["solana-policy", "Solana policy", "USDC transfers inside workspace rules."],
            ].map(([slug, item, desc]) => (
              <UiverseCard key={item} title={item} subtitle={desc} href={`/security/${slug}`} />
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(37,99,235,0.18),transparent_60%)]" />
        <div className="relative mx-auto max-w-[1280px] px-5 py-28 md:px-8">
          <h2 className="max-w-[12ch] text-5xl font-medium tracking-[-0.045em] md:text-7xl">Supply Chain, without the complexity.</h2>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/app" className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-medium text-[#05070d]">
              Open Demo <ArrowRight size={15} />
            </Link>
            <Link href="/app/new-task" className="rounded-full border border-white/30 px-5 py-3 text-sm text-white">
              Start with a task
            </Link>
          </div>
        </div>
      </section>

      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 p-4 pt-24 backdrop-blur-sm"
            onClick={() => setSearchOpen(false)}
          >
            <motion.div
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-2xl border border-white/15 bg-[#0b1018] p-4 shadow-[0_30px_80px_rgba(0,0,0,0.6)]"
            >
              <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2">
                <Search size={14} className="text-white/50" />
                <input
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search the platform..."
                  className="flex-1 bg-transparent text-sm text-white outline-none placeholder:text-white/40"
                />
                <button onClick={() => setSearchOpen(false)} className="text-xs text-white/50">Esc</button>
              </div>
              <div className="mt-3 max-h-72 overflow-y-auto">
                {[
                  ["Platform", "#platform"],
                  ["How it works", "#how"],
                  ["Integrations", "#integrations"],
                  ["Operations", "#work"],
                  ["Security", "#security"],
                  ["New task", "/app/new-task"],
                  ["Terms", "/terms"],
                  ["Privacy", "/privacy"],
                ]
                  .filter(([label]) => label.toLowerCase().includes(searchQuery.toLowerCase()))
                  .map(([label, href]) => (
                    <Link
                      key={label}
                      href={href}
                      onClick={() => setSearchOpen(false)}
                      className="block rounded-lg px-3 py-2 text-sm text-white/80 transition hover:bg-white/8"
                    >
                      {label}
                    </Link>
                  ))}
                {searchQuery && !["Platform","How it works","Integrations","Operations","Security","New task","Terms","Privacy"].some((l) => l.toLowerCase().includes(searchQuery.toLowerCase())) && (
                  <div className="px-3 py-2 text-sm text-white/50">No results</div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <OceanFloor />
      <footer className="border-t border-white/8 px-5 py-14 md:px-8">
        <div className="mx-auto grid max-w-[1280px] gap-10 md:grid-cols-[1.2fr_1fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <Image src="/assets/mako-logo.png" alt="" width={56} height={28} className="rounded-md h-7 w-auto" />
              <span className="font-semibold">MAKO</span>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-6 text-white/70">Supply Chain, without the complexity.</p>
          </div>
          <FooterCol title="Platform" links={[["Research", "#platform"], ["Negotiation", "#work"], ["Security", "#security"], ["App", "/app"]]} />
          <FooterCol title="Product" links={[["New task", "/app/new-task"], ["Procurement", "/app/procurement"], ["Treasury", "/app/treasury"], ["Audit", "/app/audit"]]} />
          <FooterCol title="Company" links={[["GitHub", "https://github.com/Ddm140207/MAKO"], ["Terms", "/terms"], ["Privacy", "/privacy"], ["llms.txt", "/llms.txt"], ["Login", "/app"]]} />
        </div>
        <div className="mx-auto mt-12 flex max-w-[1280px] flex-wrap justify-between gap-3 border-t border-white/8 pt-6 text-xs text-white/70">
          <span>MAKO · Autonomous Commerce & Supply Chain</span>
          <span>mako.it.com</span>
        </div>
      </footer>
    </main>
  );
}

function FooterCol({ title, links }: { title: string; links: string[][] }) {
  return (
    <div>
      <div className="text-xs uppercase tracking-[0.16em] text-white/70">{title}</div>
      <div className="mt-4 grid gap-2 text-sm">
        {links.map(([label, href]) => (
          <Link key={label} href={href} className="w-fit text-white/70 hover:text-white hover:underline">
            {label}
          </Link>
        ))}
      </div>
    </div>
  );
}

function BuilderVisual() {
  return (
    <div className="relative h-[220px] overflow-hidden bg-[#0b1018] p-5 text-white">
      <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
        <div className="text-[11px] uppercase tracking-[0.14em] text-white/70">New task</div>
        <p className="mt-2 text-sm text-white/85">200 industrial panels, best landed cost, Costa Rica.</p>
      </div>
      <div className="mt-3 space-y-2">
        {["Research mills", "Compare landed cost", "Open approval"].map((item, index) => (
          <div key={item} className="flex items-center justify-between rounded-xl bg-white/8 px-3 py-2 text-xs">
            <span>{item}</span>
            <span className="text-white/70">0{index + 1}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function FlywheelVisual() {
  return (
    <div className="relative grid h-[220px] place-items-center overflow-hidden bg-[#0b1018]">
      <div className="spin-slow h-36 w-36 rounded-full border border-dashed border-white/20" />
      <div className="absolute h-14 w-14 rounded-full bg-[radial-gradient(circle_at_30%_30%,#dbeafe,#2563eb_50%,#1e3a8a)] shadow-[0_0_40px_rgba(37,99,235,0.45)]" />
      {["Research", "Call", "Offer", "Audit"].map((label, index) => (
        <span
          key={label}
          className="absolute text-[11px] text-white/70"
          style={{ transform: `rotate(${index * 90}deg) translateY(-80px) rotate(-${index * 90}deg)` }}
        >
          {label}
        </span>
      ))}
    </div>
  );
}

function ApprovalVisual() {
  return (
    <div className="relative h-[220px] overflow-hidden bg-[#0b1018] p-5 text-white">
      <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
        <div className="flex items-center justify-between text-xs text-white/70">
          <span>USDC settlement</span>
          <span>Waiting</span>
        </div>
        <div className="mt-4 text-3xl font-medium tracking-tight">12,400</div>
        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-2/3 rounded-full bg-white" />
        </div>
        <div className="mt-4 inline-flex rounded-full bg-white px-3 py-1.5 text-xs font-medium text-[#05070d]">Approve to release</div>
      </div>
    </div>
  );
}
