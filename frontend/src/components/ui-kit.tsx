"use client";
import { useEffect } from "react";
import Link from "next/link";
import { animate, motion, useMotionValue, useReducedMotion, useTransform, type Variants } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { useLang } from "@/components/providers/language-provider";
import { isLang, translate } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;

type Translate = (key: string, fallback?: string) => string;

/** Plain helpers cannot use hooks; read the language set by LanguageProvider instead. */
function resolveTranslate(t?: Translate): Translate {
  if (t) return t;
  if (typeof document === "undefined") return (_key, fallback) => fallback ?? "";
  const lang = document.documentElement.lang;
  return (key, fallback) => translate(isLang(lang) ? lang : "en", key, fallback);
}

/** Page title + one-line help + optional action on the right. */
export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1 text-muted-foreground">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

/** Glass card used everywhere in the dashboard. */
export function Panel({ title, hint, action, children, className }: { title?: string; hint?: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("liquid-glass rounded-2xl p-5", className)}>
      {(title || action) && (
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            {title && <h2 className="text-sm font-medium">{title}</h2>}
            {hint && <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

const TONE: Record<string, string> = {
  ok: "bg-foreground text-background",
  warn: "border border-foreground/40 text-foreground",
  bad: "bg-destructive/15 text-destructive",
  idle: "border border-border text-muted-foreground",
  live: "border border-foreground/30 text-foreground",
};

/** Turns raw backend statuses into short words anyone understands. */
export function StatusPill({ status }: { status: string }) {
  const { t } = useLang();
  const STATUS: Record<string, { label: string; tone: "ok" | "warn" | "bad" | "idle" | "live" }> = {
    pending: { label: t("shell.status.pending", "Pending"), tone: "idle" },
    queued: { label: t("shell.status.queued", "Queued"), tone: "idle" },
    running: { label: t("shell.status.running", "Working"), tone: "live" },
    in_progress: { label: t("shell.status.in_progress", "Working"), tone: "live" },
    planning: { label: t("shell.status.planning", "Planning"), tone: "live" },
    completed: { label: t("shell.status.completed", "Done"), tone: "ok" },
    done: { label: t("shell.status.done", "Done"), tone: "ok" },
    approved: { label: t("shell.status.approved", "Approved"), tone: "ok" },
    verified: { label: t("shell.status.verified", "Verified"), tone: "ok" },
    funded: { label: t("shell.status.funded", "Held"), tone: "warn" },
    submitted: { label: t("shell.status.submitted", "Submitted"), tone: "live" },
    released: { label: t("shell.status.released", "Released"), tone: "ok" },
    approval_required: { label: t("shell.status.approval_required", "Awaiting approval"), tone: "warn" },
    failed: { label: t("shell.status.failed", "Failed"), tone: "bad" },
    rejected: { label: t("shell.status.rejected", "Rejected"), tone: "bad" },
    cancelled: { label: t("shell.status.cancelled", "Cancelled"), tone: "idle" },
  };
  const s = STATUS[status] ?? { label: status.replace(/_/g, " "), tone: "idle" as const };
  return (
    <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium capitalize", TONE[s.tone])}>
      {s.tone === "live" && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-current" />}
      {s.label}
    </span>
  );
}

export function EmptyState({ icon: Icon, title, text, href, cta }: { icon: LucideIcon; title: string; text?: string; href?: string; cta?: string }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border px-6 py-12 text-center">
      <span className="liquid-glass flex h-12 w-12 items-center justify-center rounded-2xl">
        <Icon className="h-5 w-5 text-muted-foreground" />
      </span>
      <p className="font-medium">{title}</p>
      {text && <p className="max-w-sm text-sm text-muted-foreground">{text}</p>}
      {href && cta && (
        <Link href={href} className="mt-1 rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background transition-transform hover:-translate-y-0.5">
          {cta}
        </Link>
      )}
    </div>
  );
}

const list: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };
export const rise: Variants = { hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE } } };

/** Wrap a page: children marked with <Item> slide in one after another. */
export function Stagger({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div className={className} variants={list} initial="hidden" animate="show">
      {children}
    </motion.div>
  );
}
export function Item({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div className={className} variants={rise}>
      {children}
    </motion.div>
  );
}

export function CountUp({ value, decimals = 0 }: { value: number; decimals?: number }) {
  const reduce = useReducedMotion();
  const mv = useMotionValue(reduce ? value : 0);
  const shown = useTransform(mv, (v) => v.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals }));
  useEffect(() => {
    if (reduce) {
      mv.set(value);
      return;
    }
    const c = animate(mv, value, { duration: 0.9, ease: "easeOut" });
    return () => c.stop();
  }, [value, reduce, mv]);
  return <motion.span>{shown}</motion.span>;
}

export function shortAddress(a: string) {
  return a.length > 14 ? `${a.slice(0, 6)}…${a.slice(-6)}` : a;
}

export function timeAgo(iso?: string, translator?: Translate) {
  const t = resolveTranslate(translator);
  if (!iso) return "";
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return t("shell.time.justNow", "Just now");
  if (s < 3600) return t("shell.time.minutesAgo", "{n} min ago").replace("{n}", String(Math.floor(s / 60)));
  if (s < 86400) return t("shell.time.hoursAgo", "{n} h ago").replace("{n}", String(Math.floor(s / 3600)));
  return t("shell.time.daysAgo", "{n} d ago").replace("{n}", String(Math.floor(s / 86400)));
}

/** Readable agent name derived from the backend role. */
export function agentName(a?: string | null, translator?: Translate) {
  if (!a) return "MAKO";
  const t = resolveTranslate(translator);
  const AGENTS: Record<string, string> = {
    chief: t("shell.agent.chief", "Lead agent"),
    research: t("shell.agent.research", "Research agent"),
    sourcing: t("shell.agent.sourcing", "Sourcing agent"),
    negotiation: t("shell.agent.negotiation", "Negotiation agent"),
    compliance: t("shell.agent.compliance", "Compliance agent"),
    logistics: t("shell.agent.logistics", "Logistics agent"),
    settlement: t("shell.agent.settlement", "Payments agent"),
    risk: t("shell.agent.risk", "Risk agent"),
  };
  const key = Object.keys(AGENTS).find((k) => a.toLowerCase().includes(k));
  return key ? AGENTS[key] : a;
}

/** A single loading block. */
export function Sk({ className }: { className?: string }) {
  return <div className={cn("skeleton", className)} aria-hidden />;
}

/** Loading placeholder for a list of rows (tasks, calls, activity...). */
export function SkeletonRows({ n = 4 }: { n?: number }) {
  const { t } = useLang();
  return (
    <div className="liquid-glass divide-y divide-border overflow-hidden rounded-2xl" role="status" aria-label={t("shell.common.loading", "Loading")}>
      {Array.from({ length: n }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 px-5 py-4">
          <div className="flex-1 space-y-2">
            <Sk className="h-4 w-2/5" />
            <Sk className="h-3 w-1/4" />
          </div>
          <Sk className="h-6 w-20 rounded-full" />
        </div>
      ))}
    </div>
  );
}

/** Loading placeholder for a grid of cards. */
export function SkeletonCards({ n = 4, cols = "md:grid-cols-2" }: { n?: number; cols?: string }) {
  const { t } = useLang();
  return (
    <div className={cn("grid gap-3", cols)} role="status" aria-label={t("shell.common.loading", "Loading")}>
      {Array.from({ length: n }).map((_, i) => (
        <div key={i} className="liquid-glass space-y-5 rounded-2xl p-5">
          <div className="flex items-center gap-3">
            <Sk className="h-11 w-11 rounded-xl" />
            <div className="flex-1 space-y-2">
              <Sk className="h-4 w-3/5" />
              <Sk className="h-3 w-2/5" />
            </div>
          </div>
          <Sk className="h-3 w-4/5" />
        </div>
      ))}
    </div>
  );
}
