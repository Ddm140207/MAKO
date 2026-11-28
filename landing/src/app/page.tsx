"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, ChevronDown, Menu, Search, X } from "lucide-react";
import DotMeshText from "@/components/dot-mesh-text";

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
      ["Open app", "/app"],
      ["GitHub", "https://github.com/Ddm140207/MAKO"],
      ["llms.txt", "/llms.txt"],
    ],
  },
];

const threads = [
  {
    status: "Quoted · 46 sec",
    messages: [
      ["buyer", "Buyer", "Landed cost for 200 industrial panels into Costa Rica?"],
      ["agent", "MAKO", "Three qualified mills. Best offer is CIF Limón, 18-day lead. Open negotiation?"],
      ["buyer", "Buyer", "Yes. Hold payment until I approve."],
    ],
  },
  {
    status: "Escalated · 32 sec",
    messages: [
      ["buyer", "Buyer", "The mill just changed the unit price."],
      ["agent", "MAKO", "Confirmed. New quote is above policy. I paused settlement and opened an approval."],
      ["buyer", "Buyer", "Good. Don’t wire anything."],
    ],
  },
  {
    status: "Updated · 52 sec",
    messages: [
      ["buyer", "Buyer", "Can we add 40 units to the same vessel?"],
      ["agent", "MAKO", "Space is open until Friday. I’ll update the reservation and keep the original terms."],
      ["buyer", "Buyer", "Do it."],
    ],
  },
  {
    status: "Routed · 18 sec",
    messages: [
      ["agent", "MAKO", "The container missed the cutoff. Want a revised handoff?"],
      ["buyer", "Buyer", "Yes. Keep the same supplier."],
      ["agent", "MAKO", "Rerouted. Evidence is on the operation. No payment moved."],
    ],
  },
] as const;

const examples = [
  { image: "/visuals/port.png", kicker: "Sourcing", title: "200 panels. Three mills. One offer worth approving." },
  { image: "/visuals/call.png", kicker: "Negotiation", title: "Call the supplier. Capture the new price. Stop if it moves." },
  { image: "/visuals/warehouse.png", kicker: "Logistics", title: "The handoff slipped. Replan it before anyone chases a truck." },
  { image: "/visuals/solar.png", kicker: "Qualification", title: "Know the manufacturer before a dollar is allowed to move." },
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
  const [openNav, setOpenNav] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const [active, setActive] = useState(0);
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (media.matches) return;
    const id = window.setInterval(() => setActive((v) => (v + 1) % threads.length), 5200);
    return () => window.clearInterval(id);
  }, []);

  const lightHeader = scrolled || mobile || openNav !== null;

  return (
    <main className="bg-[#05070d] text-[#f2efe8]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-white focus:px-3 focus:py-2 focus:text-black">
        Skip to content
      </a>

      <header
        className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
          lightHeader ? "border-b border-white/10 bg-[#05070d]/92 backdrop-blur" : "bg-transparent"
        }`}
      >
        <div className="mx-auto flex h-[72px] max-w-[1280px] items-center justify-between gap-4 px-5 md:px-8">
          <Link href="/" className="flex items-center gap-2.5" aria-label="MAKO home">
            <Image src="/assets/mako-logo.png" alt="" width={26} height={26} className="rounded-md" />
            <span className="text-[15px] font-semibold tracking-tight">MAKO</span>
          </Link>

          <div className="hidden flex-1 items-center justify-center lg:flex">
            <button className="flex w-full max-w-md items-center gap-2 rounded-full border border-white/12 bg-white/5 px-4 py-2 text-sm text-white/70 transition hover:bg-white/8">
              <Search size={14} />
              <span>Search the platform</span>
              <span className="ml-auto rounded border border-white/15 px-1.5 py-0.5 text-[10px]">⌘K</span>
            </button>
          </div>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
            {nav.map((item) => (
              <div
                key={item.label}
                className="relative"
                onMouseEnter={() => setOpenNav(item.label)}
                onMouseLeave={() => setOpenNav(null)}
              >
                <button
                  className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-sm text-white/85"
                  aria-expanded={openNav === item.label}
                  onClick={() => setOpenNav(openNav === item.label ? null : item.label)}
                >
                  {item.label}
                  <ChevronDown size={14} className={openNav === item.label ? "rotate-180" : ""} />
                </button>
                {openNav === item.label && (
                  <div className="absolute left-0 top-full w-56 rounded-2xl border border-white/10 bg-[#0b1018] p-2 text-[#f2efe8] shadow-[0_20px_60px_rgba(0,0,0,0.5)]">
                    {item.links.map(([label, href]) => (
                      <Link key={label} href={href} className="block rounded-xl px-3 py-2.5 text-sm hover:bg-white/8">
                        {label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link href="/app" className="hidden rounded-full px-3 py-2 text-sm text-white/80 sm:inline">
              Login
            </Link>
            <Link href="/app" className="rounded-full bg-white px-4 py-2 text-sm font-medium text-[#05070d]">
              Open app
            </Link>
            <button className="rounded-full p-2 lg:hidden" aria-label={mobile ? "Close menu" : "Open menu"} onClick={() => setMobile((v) => !v)}>
              {mobile ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
        {mobile && (
          <div className="border-t border-white/10 bg-[#05070d] px-5 py-4 lg:hidden">
            <button className="mb-4 flex w-full items-center gap-2 rounded-full border border-white/12 bg-white/5 px-4 py-2 text-sm text-white/70">
              <Search size={14} /> Search
            </button>
            {nav.map((item) => (
              <div key={item.label} className="border-b border-white/8 py-3">
                <div className="text-xs uppercase tracking-[0.16em] text-white/70">{item.label}</div>
                <div className="mt-2 grid gap-1">
                  {item.links.map(([label, href]) => (
                    <Link key={label} href={href} onClick={() => setMobile(false)} className="py-1.5 text-sm">
                      {label}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </header>

      <section id="content" className="relative min-h-[100svh] overflow-hidden bg-[#05070d]">
        <Image src="/visuals/hero-ocean.png" alt="" fill priority className="hero-drift object-cover object-center opacity-70" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,7,13,0.35)_0%,rgba(5,7,13,0.85)_100%)]" />
        <div className="relative mx-auto flex min-h-[100svh] max-w-[1280px] flex-col justify-center px-5 pb-16 pt-28 md:px-8">
          <div className="max-w-[900px]">
            <DotMeshText className="mb-6" />
            <h1 className="sr-only">MAKO — AI agents that turn sourcing intent into executed supply.</h1>
            <p className="max-w-[58ch] text-lg leading-7 text-white/70 md:text-xl">
              Turn sourcing intent into executed supply. Research, negotiate, and settle only after a permitted approval.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="#platform" className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-medium text-[#05070d] transition hover:bg-white/90">
                Explore the platform <ArrowRight size={15} />
              </Link>
              <Link href="/app" className="rounded-full border border-white/25 px-5 py-3 text-sm text-white transition hover:bg-white/8">
                Open app
              </Link>
            </div>
          </div>
          <div className="mt-12 w-full max-w-[420px]">
            <ChatStage active={active} onSelect={setActive} />
          </div>
        </div>
      </section>

      <section aria-label="Integrations" className="border-b border-white/8 bg-[#05070d]">
        <div className="mx-auto grid max-w-[1280px] grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
          {["Firecrawl", "ElevenLabs", "Solana", "OpenRouter", "Whisper", "Resend"].map((name) => (
            <div key={name} className="flex h-20 items-center justify-center border-r border-white/8 px-4 text-center text-[13px] tracking-[0.02em] text-white/70 last:border-r-0">
              {name}
            </div>
          ))}
        </div>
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
                <p className="mt-3 text-[15px] leading-7 text-white/65">{text as string}</p>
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
          <p className="max-w-md text-lg leading-8 text-white/65">
            Research, voice, approvals, and settlement stay connected. A reliable operation starts as a prompt.
          </p>
        </div>
        <div className="relative mt-12 aspect-[16/9] overflow-hidden rounded-[32px] border border-white/10 bg-[#0b1018]">
          <Image src="/visuals/platform.png" alt="Dark glass operations panel over open water" fill className="object-cover" />
        </div>
        <div className="mt-5 grid overflow-hidden rounded-[28px] border border-white/10 bg-white/[0.03] md:grid-cols-5">
          {["Discover", "Qualify", "Negotiate", "Approve", "Settle"].map((step, index) => (
            <div key={step} className="flex items-center gap-3 border-b border-white/8 px-5 py-6 last:border-b-0 md:border-b-0 md:border-r md:last:border-r-0">
              <span className="text-xs text-white/70">0{index + 1}</span>
              <span className="text-sm font-medium">{step}</span>
            </div>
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
          <div className="flex gap-4 transition-transform duration-500" style={{ transform: `translateX(-${slide * 78}%)` }}>
            {examples.map((item) => (
              <article key={item.title} className="relative h-[460px] w-[86%] shrink-0 overflow-hidden rounded-[28px] md:w-[42%]">
                <Image src={item.image} alt="" fill className="object-cover" />
                <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.1),rgba(0,0,0,0.78))]" />
                <div className="absolute inset-x-0 bottom-0 p-7 text-white">
                  <div className="text-xs uppercase tracking-[0.16em] text-white/80">{item.kicker}</div>
                  <p className="mt-3 max-w-[18ch] text-2xl font-medium leading-tight tracking-[-0.03em]">{item.title}</p>
                </div>
              </article>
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
            <Image src="/assets/mako-logo.png" alt="" width={36} height={36} className="rounded-full" />
            <span>MAKO · Operating principle</span>
          </footer>
        </blockquote>
      </section>

      <section id="security" className="border-y border-white/8 bg-[#070a12]">
        <div className="mx-auto max-w-[1280px] px-5 py-24 md:px-8">
          <h2 className="max-w-[12ch] text-4xl font-medium tracking-[-0.04em] md:text-6xl">Permissioned by design.</h2>
          <p className="mt-5 max-w-xl text-lg leading-8 text-white/65">
            Workspaces, roles, and approvals stay in the path of every consequential action. If a provider is not connected, MAKO says so.
          </p>
          <div className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-[28px] border border-white/10 bg-white/8 md:grid-cols-3 lg:grid-cols-6">
            {["Workspaces", "Roles", "Approvals", "Audit trail", "Escrow", "Solana policy"].map((item) => (
              <div key={item} className="bg-[#070a12] px-4 py-8 text-center text-sm font-medium text-white/70">
                {item}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-[#05070d]">
        <Image src="/visuals/hero-ocean.png" alt="" fill className="object-cover opacity-40" />
        <div className="absolute inset-0 bg-black/55" />
        <div className="relative mx-auto max-w-[1280px] px-5 py-28 md:px-8">
          <h2 className="max-w-[12ch] text-5xl font-medium tracking-[-0.045em] md:text-7xl">Open the workspace.</h2>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/app" className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-medium text-[#05070d]">
              Open app <ArrowRight size={15} />
            </Link>
            <Link href="/app/new-task" className="rounded-full border border-white/30 px-5 py-3 text-sm text-white">
              Start with a task
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/8 px-5 py-14 md:px-8">
        <div className="mx-auto grid max-w-[1280px] gap-10 md:grid-cols-[1.2fr_1fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <Image src="/assets/mako-logo.png" alt="" width={28} height={28} className="rounded-md" />
              <span className="font-semibold">MAKO</span>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-6 text-white/70">Autonomous commerce and supply chain. From intent to an approval you can inspect.</p>
          </div>
          <FooterCol title="Platform" links={[["Research", "#platform"], ["Negotiation", "#work"], ["Security", "#security"], ["App", "/app"]]} />
          <FooterCol title="Product" links={[["New task", "/app/new-task"], ["Procurement", "/app/procurement"], ["Treasury", "/app/treasury"], ["Audit", "/app/audit"]]} />
          <FooterCol title="Company" links={[["GitHub", "https://github.com/Ddm140207/MAKO"], ["llms.txt", "/llms.txt"], ["Login", "/app"]]} />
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

function ChatStage({ active, onSelect }: { active: number; onSelect: (index: number) => void }) {
  return (
    <div className="relative h-[420px] w-full">
      {threads.map((thread, index) => {
        const offset = (index - active + threads.length) % threads.length;
        const visible = offset < 3;
        return (
          <button
            key={thread.status}
            onClick={() => onSelect(index)}
            className="absolute right-0 top-0 w-[min(100%,380px)] rounded-[28px] border border-white/12 bg-white/[0.06] p-4 text-left shadow-[0_30px_80px_rgba(0,0,0,0.5)] backdrop-blur-xl transition-all duration-700"
            style={{
              transform: `translate(${offset * 22}px, ${offset * 26}px) scale(${1 - offset * 0.04})`,
              opacity: visible ? 1 - offset * 0.3 : 0,
              zIndex: 10 - offset,
              pointerEvents: offset === 0 ? "auto" : "none",
            }}
            aria-hidden={offset !== 0}
            tabIndex={offset === 0 ? 0 : -1}
          >
            <div className="space-y-3">
              {thread.messages.map(([who, speaker, text]) => (
                <div key={text} className={who === "agent" ? "rounded-2xl bg-[#0b1018] p-3.5 text-white" : "rounded-2xl bg-white/10 p-3.5 text-white"}>
                  <div className="mb-1 flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] opacity-70">
                    {who === "agent" && <span className="h-2.5 w-2.5 rounded-full bg-[radial-gradient(circle_at_30%_30%,#dbeafe,#2563eb_55%,#1e3a8a)]" />}
                    {speaker}
                  </div>
                  <p className="text-sm leading-5">{text}</p>
                </div>
              ))}
            </div>
            <div className="mt-3 rounded-full bg-white/10 px-3 py-2 text-xs text-white">{thread.status}</div>
          </button>
        );
      })}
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
