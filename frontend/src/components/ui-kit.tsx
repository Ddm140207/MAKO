"use client";
import { useEffect } from "react";
import Link from "next/link";
import { animate, motion, useMotionValue, useReducedMotion, useTransform, type Variants } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;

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

const STATUS: Record<string, { label: string; tone: "ok" | "warn" | "bad" | "idle" | "live" }> = {
  pending: { label: "Waiting", tone: "idle" },
  queued: { label: "Waiting", tone: "idle" },
  running: { label: "Working", tone: "live" },
  in_progress: { label: "Working", tone: "live" },
  planning: { label: "Planning", tone: "live" },
  completed: { label: "Done", tone: "ok" },
  done: { label: "Done", tone: "ok" },
  approved: { label: "Approved", tone: "ok" },
  verified: { label: "Verified", tone: "ok" },
  funded: { label: "Held", tone: "warn" },
  submitted: { label: "Sent", tone: "live" },
  released: { label: "Released", tone: "ok" },
  approval_required: { label: "Needs your OK", tone: "warn" },
  failed: { label: "Failed", tone: "bad" },
  rejected: { label: "Rejected", tone: "bad" },
  cancelled: { label: "Cancelled", tone: "idle" },
};

const TONE: Record<string, string> = {
  ok: "bg-foreground text-background",
  warn: "border border-foreground/40 text-foreground",
  bad: "bg-destructive/15 text-destructive",
  idle: "border border-border text-muted-foreground",
  live: "border border-foreground/30 text-foreground",
};

/** Turns raw backend statuses into short words anyone understands. */
export function StatusPill({ status }: { status: string }) {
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

export function timeAgo(iso?: string) {
  if (!iso) return "";
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return `${Math.floor(s / 86400)} d ago`;
}

/** Friendly agent name from the backend role ("sourcing" -> "Sourcing agent"). */
export function agentName(a?: string | null) {
  if (!a) return "MAKO";
  return a.toLowerCase().includes("agent") ? a : `${a.charAt(0).toUpperCase()}${a.slice(1)} agent`;
}
