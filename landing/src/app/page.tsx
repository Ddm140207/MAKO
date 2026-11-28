"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, ChevronDown, Menu, X } from "lucide-react";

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
  {
    image: "/visuals/port.png",
    kicker: "Sourcing",
    title: "200 panels. Three mills. One offer worth approving.",
  },
  {
    image: "/visuals/call.png",
    kicker: "Negotiation",
    title: "Call the supplier. Capture the new price. Stop if it moves.",
  },
  {
    image: "/visuals/warehouse.png",
    kicker: "Logistics",
    title: "The handoff slipped. Replan it before anyone chases a truck.",
  },
  {
    image: "/visuals/solar.png",
    kicker: "Qualification",
    title: "Know the manufacturer before a dollar is allowed to move.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "MAKO",
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  description:
    "MAKO turns sourcing intent into executed supply. AI agents research suppliers, negotiate, and settle only after approval.",
  url: "https://mako.it.com",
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
    const id = window.setInterval(() => setActive((value) => (value + 1) % threads.length), 5200);
    return () => window.clearInterval(id);
  }, []);

  const lightHeader = scrolled || mobile || openNav !== null;

  return (
    <main className="bg-[#f4f1eb] text-[#161513]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-white focus:px-3 focus:py-2">
        Skip to content
      </a>

      <header
        className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
          lightHeader ? "border-b border-black/8 bg-[#f4f1eb]/92 text-[#161513] backdrop-blur" : "text-white"
        }`}
      >
        <div className="mx-auto flex h-[72px] max-w-[1240px] items-center justify-between px-5 md:px-8">
          <Link href="/" className="flex items-center gap-2.5" aria-label="MAKO home">
            <Image src="/assets/mako-logo.png" alt="" width={28} height={28} className="rounded-md bg-black" />
            <span className="text-[15px] font-semibold tracking-tight">MAKO</span>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
            {nav.map((item) => (
              <div
                key={item.label}
                className="relative"
                onMouseEnter={() => setOpenNav(item.label)}
                onMouseLeave={() => setOpenNav(null)}
              >
                <button
                  className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-sm"
                  aria-expanded={openNav === item.label}
                  onClick={() => setOpenNav(openNav === item.label ? null : item.label)}
                >
                  {item.label}
                  <ChevronDown size={14} className={openNav === item.label ? "rotate-180" : ""} />
                </button>
                {openNav === item.label && (
                  <div className="absolute left-0 top-full w-56 rounded-2xl border border-black/8 bg-[#f4f1eb] p-2 text-[#161513] shadow-[0_20px_60px_rgba(0,0,0,0.12)]">
                    {item.links.map(([label, href]) => (
                      <Link key={label} href={href} className="block rounded-xl px-3 py-2.5 text-sm hover:bg-black/5">
                        {label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link href="/app" className={`hidden rounded-full px-3 py-2 text-sm sm:inline ${lightHeader ? "text-[#161513]" : "text-white"}`}>
              Login
            </Link>
            <Link
              href="/app"
              className={`rounded-full px-4 py-2 text-sm font-medium shadow-sm ${lightHeader ? "bg-[#161513] text-white" : "bg-white text-[#161513]"}`}
            >
              Open app
            </Link>
            <button className="rounded-full p-2 lg:hidden" aria-label={mobile ? "Close menu" : "Open menu"} onClick={() => setMobile((value) => !value)}>
              {mobile ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
        {mobile && (
          <div className="border-t border-black/8 bg-[#f4f1eb] px-5 py-4 text-[#161513] lg:hidden">
            {nav.map((item) => (
              <div key={item.label} className="border-b border-black/8 py-3">
                <div className="text-xs uppercase tracking-[0.16em] text-[#4e4943]">{item.label}</div>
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

      <section id="content" className="relative min-h-[100svh] overflow-hidden bg-[#071018] text-white">
        <Image src="/visuals/hero-ocean.png" alt="" fill priority className="hero-drift object-cover object-center" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(4,8,14,0.78)_0%,rgba(4,8,14,0.42)_46%,rgba(4,8,14,0.2)_100%)]" />
        <div className="relative mx-auto grid min-h-[100svh] max-w-[1240px] items-center gap-10 px-5 pb-16 pt-28 md:px-8 lg:grid-cols-[0.92fr_1.08fr]">
          <div>
            <h1 className="max-w-[11ch] text-[52px] font-medium leading-[0.96] tracking-[-0.045em] md:text-[76px]">
              AI agents that turn sourcing intent into executed supply.
            </h1>
            <Link
              href="#platform"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-medium text-[#161513] transition hover:bg-white/90"
            >
              Explore the platform <ArrowRight size={15} />
            </Link>
          </div>
          <ChatStage active={active} onSelect={setActive} />
        </div>
      </section>

      <section aria-label="Integrations" className="border-b border-black/8">
        <div className="mx-auto grid max-w-[1240px] grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
          {["Firecrawl", "ElevenLabs", "Solana", "OpenRouter", "Whisper", "Resend"].map((name) => (
            <div key={name} className="flex h-24 items-center justify-center border-r border-black/8 px-4 text-center text-[15px] tracking-[-0.03em] text-[#6a645c] last:border-r-0">
              {name}
            </div>
          ))}
        </div>
      </section>

      <section id="difference" className="mx-auto max-w-[1240px] px-5 py-24 md:px-8 md:py-32">
        <p className="text-xs uppercase tracking-[0.18em] text-[#4e4943]">The difference</p>
        <h2 className="mt-4 max-w-[16ch] text-4xl font-medium leading-[1.02] tracking-[-0.04em] md:text-6xl">
          Why operators run commercial work through MAKO.
        </h2>
        <div className="mt-14 grid gap-5 lg:grid-cols-3">
          <article className="overflow-hidden rounded-[28px] bg-white shadow-[0_20px_60px_rgba(22,21,19,0.05)]">
            <BuilderVisual />
            <div className="p-7">
              <h3 className="text-[22px] font-medium tracking-[-0.03em]">1. Anyone can start an operation.</h3>
              <p className="mt-3 text-[15px] leading-7 text-[#4e4943]">The person closest to the buy writes the outcome. MAKO turns it into tracked work.</p>
            </div>
          </article>
          <article className="overflow-hidden rounded-[28px] bg-white shadow-[0_20px_60px_rgba(22,21,19,0.05)]">
            <FlywheelVisual />
            <div className="p-7">
              <h3 className="text-[22px] font-medium tracking-[-0.03em]">2. The file gets sharper as agents work.</h3>
              <p className="mt-3 text-[15px] leading-7 text-[#4e4943]">Research, calls, and offers land in one operation. Nothing is marked done without evidence.</p>
            </div>
          </article>
          <article className="overflow-hidden rounded-[28px] bg-white shadow-[0_20px_60px_rgba(22,21,19,0.05)]">
            <ApprovalVisual />
            <div className="p-7">
              <h3 className="text-[22px] font-medium tracking-[-0.03em]">3. Money waits for permission.</h3>
              <p className="mt-3 text-[15px] leading-7 text-[#4e4943]">USDC moves only inside workspace policy, after the right person approves.</p>
            </div>
          </article>
        </div>
      </section>

      <section id="platform" className="mx-auto max-w-[1240px] px-5 pb-8 md:px-8">
        <div className="grid items-end gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[#4e4943]">The platform</p>
            <h2 className="mt-4 max-w-[14ch] text-4xl font-medium leading-[1.02] tracking-[-0.04em] md:text-6xl">
              One workspace across the commercial lifecycle.
            </h2>
          </div>
          <p className="max-w-md text-lg leading-8 text-[#4e4943]">
            Research, voice, approvals, and settlement stay connected. A reliable operation starts as a prompt.
          </p>
        </div>
        <div className="relative mt-12 aspect-[16/9] overflow-hidden rounded-[32px] bg-[#071018] shadow-[0_30px_80px_rgba(22,21,19,0.12)]">
          <Image src="/visuals/platform.png" alt="Dark glass operations panel over open water" fill className="object-cover" />
        </div>
        <div className="mt-5 grid overflow-hidden rounded-[28px] border border-black/8 bg-white md:grid-cols-5">
          {["Discover", "Qualify", "Negotiate", "Approve", "Settle"].map((step, index) => (
            <div key={step} className="flex items-center gap-3 border-b border-black/8 px-5 py-6 last:border-b-0 md:border-b-0 md:border-r md:last:border-r-0">
              <span className="text-xs text-[#6a645c]">0{index + 1}</span>
              <span className="text-sm font-medium">{step}</span>
            </div>
          ))}
        </div>
      </section>

      <section id="work" className="mx-auto max-w-[1240px] px-5 py-24 md:px-8 md:py-28">
        <div className="flex items-end justify-between gap-6">
          <h2 className="max-w-[12ch] text-4xl font-medium tracking-[-0.04em] md:text-5xl">Operations, not slogans.</h2>
          <div className="hidden gap-2 sm:flex">
            <button aria-label="Previous example" onClick={() => setSlide((value) => (value + examples.length - 1) % examples.length)} className="grid h-11 w-11 place-items-center rounded-full border border-black/15">
              <ArrowRight size={16} className="rotate-180" />
            </button>
            <button aria-label="Next example" onClick={() => setSlide((value) => (value + 1) % examples.length)} className="grid h-11 w-11 place-items-center rounded-full border border-black/15">
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
        <div className="mt-10 overflow-hidden">
          <div className="flex gap-4 transition-transform duration-500" style={{ transform: `translateX(-${slide * 78}%)` }}>
            {examples.map((item) => (
              <article key={item.title} className="relative h-[460px] w-[86%] shrink-0 overflow-hidden rounded-[28px] md:w-[42%]">
                <Image src={item.image} alt="" fill className="object-cover" />
                <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.05),rgba(0,0,0,0.72))]" />
                <div className="absolute inset-x-0 bottom-0 p-7 text-white">
                  <div className="text-xs uppercase tracking-[0.16em] text-white/80">{item.kicker}</div>
                  <p className="mt-3 max-w-[18ch] text-2xl font-medium leading-tight tracking-[-0.03em]">{item.title}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1240px] items-center gap-10 px-5 pb-24 md:px-8 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="relative h-[520px] overflow-hidden rounded-[32px]">
          <Image src="/visuals/port.png" alt="Container port at dusk" fill className="object-cover" />
        </div>
        <blockquote>
          <p className="text-3xl font-medium leading-snug tracking-[-0.035em] md:text-[40px]">
            “A completed payment is not a story the model tells. It is a signature the workspace can show.”
          </p>
          <footer className="mt-8 flex items-center gap-3 text-sm text-[#4e4943]">
            <Image src="/assets/mako-logo.png" alt="" width={36} height={36} className="rounded-full bg-black" />
            <span>MAKO · Operating principle</span>
          </footer>
        </blockquote>
      </section>

      <section id="security" className="border-y border-black/8 bg-white">
        <div className="mx-auto max-w-[1240px] px-5 py-24 md:px-8">
          <h2 className="max-w-[12ch] text-4xl font-medium tracking-[-0.04em] md:text-6xl">Permissioned by design.</h2>
          <p className="mt-5 max-w-xl text-lg leading-8 text-[#4e4943]">
            Workspaces, roles, and approvals stay in the path of every consequential action. If a provider is not connected, MAKO says so.
          </p>
          <div className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-[28px] border border-black/8 bg-black/8 md:grid-cols-3 lg:grid-cols-6">
            {["Workspaces", "Roles", "Approvals", "Audit trail", "Escrow", "Solana policy"].map((item) => (
              <div key={item} className="bg-white px-4 py-8 text-center text-sm font-medium text-[#4e4943]">
                {item}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-[#071018] text-white">
        <Image src="/visuals/hero-ocean.png" alt="" fill className="object-cover opacity-50" />
        <div className="absolute inset-0 bg-black/45" />
        <div className="relative mx-auto max-w-[1240px] px-5 py-28 md:px-8">
          <h2 className="max-w-[12ch] text-5xl font-medium tracking-[-0.045em] md:text-7xl">Open the workspace.</h2>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/app" className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-medium text-[#161513]">
              Open app <ArrowRight size={15} />
            </Link>
            <Link href="/app/new-task" className="rounded-full border border-white/30 px-5 py-3 text-sm text-white">
              Start with a task
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-black/8 px-5 py-14 md:px-8">
        <div className="mx-auto grid max-w-[1240px] gap-10 md:grid-cols-[1.2fr_1fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <Image src="/assets/mako-logo.png" alt="" width={28} height={28} className="rounded-md bg-black" />
              <span className="font-semibold">MAKO</span>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-6 text-[#4e4943]">Autonomous commerce and supply chain. From intent to an approval you can inspect.</p>
          </div>
          <FooterCol title="Platform" links={[["Research", "#platform"], ["Negotiation", "#work"], ["Security", "#security"], ["App", "/app"]]} />
          <FooterCol title="Product" links={[["New task", "/app/new-task"], ["Procurement", "/app/procurement"], ["Treasury", "/app/treasury"], ["Audit", "/app/audit"]]} />
          <FooterCol title="Company" links={[["GitHub", "https://github.com/Ddm140207/MAKO"], ["llms.txt", "/llms.txt"], ["Login", "/app"]]} />
        </div>
        <div className="mx-auto mt-12 flex max-w-[1240px] flex-wrap justify-between gap-3 border-t border-black/8 pt-6 text-xs text-[#4e4943]">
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
      <div className="text-xs uppercase tracking-[0.16em] text-[#4e4943]">{title}</div>
      <div className="mt-4 grid gap-2 text-sm">
        {links.map(([label, href]) => (
          <Link key={label} href={href} className="w-fit hover:underline">
            {label}
          </Link>
        ))}
      </div>
    </div>
  );
}

function ChatStage({ active, onSelect }: { active: number; onSelect: (index: number) => void }) {
  return (
    <div className="relative h-[560px]">
      {threads.map((thread, index) => {
        const offset = (index - active + threads.length) % threads.length;
        const visible = offset < 3;
        return (
          <button
            key={thread.status}
            onClick={() => onSelect(index)}
            className="absolute right-0 top-8 w-[min(100%,380px)] rounded-[28px] border border-white/15 bg-white/10 p-4 text-left shadow-[0_30px_80px_rgba(0,0,0,0.35)] backdrop-blur-xl transition-all duration-700"
            style={{
              transform: `translate(${offset * 28}px, ${offset * 34}px) scale(${1 - offset * 0.045})`,
              opacity: visible ? 1 - offset * 0.28 : 0,
              zIndex: 10 - offset,
              pointerEvents: offset === 0 ? "auto" : "none",
            }}
            aria-hidden={offset !== 0}
            tabIndex={offset === 0 ? 0 : -1}
          >
            <div className="space-y-3">
              {thread.messages.map(([who, speaker, text]) => (
                <div key={text} className={who === "agent" ? "rounded-2xl bg-[#101820] p-3.5 text-white" : "rounded-2xl bg-white p-3.5 text-[#161513]"}>
                  <div className="mb-1 flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] opacity-70">
                    {who === "agent" && <span className="h-2.5 w-2.5 rounded-full bg-[radial-gradient(circle_at_30%_30%,#dbeafe,#2563eb_55%,#1e3a8a)]" />}
                    {speaker}
                  </div>
                  <p className="text-sm leading-5">{text}</p>
                </div>
              ))}
            </div>
            <div className="mt-3 rounded-full bg-[#172033] px-3 py-2 text-xs text-white">{thread.status}</div>
          </button>
        );
      })}
    </div>
  );
}

function BuilderVisual() {
  return (
    <div className="relative h-[250px] overflow-hidden bg-[#10151c] p-5 text-white">
      <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
        <div className="text-[11px] uppercase tracking-[0.14em] text-white/60">New task</div>
        <p className="mt-2 text-sm text-white/85">200 industrial panels, best landed cost, Costa Rica.</p>
      </div>
      <div className="mt-3 space-y-2">
        {["Research mills", "Compare landed cost", "Open approval"].map((item, index) => (
          <div key={item} className="flex items-center justify-between rounded-xl bg-white/8 px-3 py-2 text-xs">
            <span>{item}</span>
            <span className="text-white/55">0{index + 1}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function FlywheelVisual() {
  return (
    <div className="relative grid h-[250px] place-items-center overflow-hidden bg-[#14110e]">
      <div className="spin-slow h-40 w-40 rounded-full border border-dashed border-white/25" />
      <div className="absolute h-16 w-16 rounded-full bg-[radial-gradient(circle_at_30%_30%,#dbeafe,#2563eb_50%,#1e3a8a)] shadow-[0_0_40px_rgba(37,99,235,0.45)]" />
      {["Research", "Call", "Offer", "Audit"].map((label, index) => (
        <span
          key={label}
          className="absolute text-[11px] text-white/75"
          style={{ transform: `rotate(${index * 90}deg) translateY(-92px) rotate(-${index * 90}deg)` }}
        >
          {label}
        </span>
      ))}
    </div>
  );
}

function ApprovalVisual() {
  return (
    <div className="relative h-[250px] overflow-hidden bg-[#1c140f] p-5 text-white">
      <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
        <div className="flex items-center justify-between text-xs text-white/60">
          <span>USDC settlement</span>
          <span>Waiting</span>
        </div>
        <div className="mt-4 text-3xl font-medium tracking-tight">12,400</div>
        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-2/3 rounded-full bg-white" />
        </div>
        <div className="mt-4 inline-flex rounded-full bg-white px-3 py-1.5 text-xs font-medium text-[#161513]">Approve to release</div>
      </div>
    </div>
  );
}
