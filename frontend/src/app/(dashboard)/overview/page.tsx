"use client";
import { useEffect } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { ArrowRight, CheckCircle2, Clock, ListChecks, Plug } from "lucide-react";
import { api } from "@/lib/api";
import LiveEvents from "@/components/live-events";
import { usePendingApprovals } from "@/components/section-tabs";
import type { Task, Operation } from "@/types";

function CountUp({ value }: { value: number }) {
  const reduce = useReducedMotion();
  const mv = useMotionValue(reduce ? value : 0);
  const rounded = useTransform(mv, (v) => Math.round(v));
  useEffect(() => {
    if (reduce) {
      mv.set(value);
      return;
    }
    const c = animate(mv, value, { duration: 0.9, ease: "easeOut" });
    return () => c.stop();
  }, [value, reduce, mv]);
  return <motion.span>{rounded}</motion.span>;
}

const CONNECTION_LABELS: Record<string, string> = {
  firecrawl: "Supplier search",
  elevenlabs: "Voice calls",
  solana: "Payments (USDC)",
  email: "Email",
};

const item = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const } } };

export default function OverviewPage() {
  const ops = useQuery({ queryKey: ["operations"], queryFn: async () => (await api.get("/api/v1/operations")).data });
  const tasks = useQuery({ queryKey: ["tasks"], queryFn: async () => (await api.get("/api/v1/tasks")).data });
  const integ = useQuery({ queryKey: ["integrations"], queryFn: async () => (await api.get("/api/v1/integrations/status")).data });
  const pending = usePendingApprovals();

  const taskList: Task[] = Array.isArray(tasks.data) ? tasks.data : [];
  const opList: Operation[] = Array.isArray(ops.data) ? ops.data : [];
  const running = taskList.filter((t) => t.status === "running" || t.status === "pending").length;
  const done = taskList.filter((t) => t.status === "completed").length;
  const connections = integ.data ? Object.entries(integ.data as Record<string, { configured?: boolean }>) : [];
  const missing = connections.filter(([, v]) => !v?.configured).length;

  const stats = [
    { label: "In progress", value: running, icon: Clock },
    { label: "Done", value: done, icon: CheckCircle2 },
    { label: "Orders", value: opList.length, icon: ListChecks },
  ];

  return (
    <motion.div className="space-y-6" initial="hidden" animate="show" transition={{ staggerChildren: 0.08 }}>
      <motion.div variants={item}>
        <h1 className="text-3xl font-semibold tracking-tight">Summary</h1>
        <p className="text-muted-foreground">Everything MAKO is doing, in one place.</p>
      </motion.div>

      {/* The one thing that needs a human */}
      <motion.div variants={item}>
        <Link
          href="/approvals"
          className="liquid-glass group flex items-center justify-between gap-4 rounded-2xl p-5 transition-transform duration-200 hover:-translate-y-0.5"
        >
          <div>
            <p className="text-sm text-muted-foreground">Waiting for you</p>
            <p className="mt-1 text-xl font-semibold">
              {pending > 0 ? `${pending} ${pending === 1 ? "decision needs" : "decisions need"} your OK` : "Nothing is waiting for you"}
            </p>
          </div>
          {pending > 0 && (
            <span className="flex items-center gap-2 text-sm font-medium">
              Review <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </span>
          )}
        </Link>
      </motion.div>

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map(({ label, value, icon: Icon }) => (
          <motion.div key={label} variants={item} className="liquid-glass rounded-2xl p-5">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-sm">{label}</span>
              <Icon className="h-4 w-4" />
            </div>
            <div className="mt-3 text-4xl font-semibold tabular-nums tracking-tight">
              <CountUp value={value} />
            </div>
          </motion.div>
        ))}
      </div>

      <motion.div variants={item} className="liquid-glass rounded-2xl p-5">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Plug className="h-4 w-4 text-muted-foreground" />
            <h2 className="text-sm font-medium">Connections</h2>
          </div>
          {missing > 0 && (
            <Link href="/integrations" className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
              {missing} to set up
            </Link>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {connections.map(([k, v]) => (
            <span
              key={k}
              className={
                v?.configured
                  ? "flex items-center gap-2 rounded-full bg-foreground px-3 py-1 text-xs font-medium text-background"
                  : "flex items-center gap-2 rounded-full border border-border px-3 py-1 text-xs text-muted-foreground"
              }
            >
              <span className={v?.configured ? "h-1.5 w-1.5 rounded-full bg-background" : "h-1.5 w-1.5 rounded-full bg-muted-foreground/50"} />
              {CONNECTION_LABELS[k] ?? k}
              {v?.configured ? "" : " · not set up"}
            </span>
          ))}
        </div>
      </motion.div>

      <motion.div variants={item} className="liquid-glass rounded-2xl p-5">
        <h2 className="mb-4 text-sm font-medium">Latest orders</h2>
        <div className="space-y-1">
          {opList.slice(0, 6).map((o) => (
            <div key={o.id} className="flex items-center justify-between rounded-lg px-2 py-2 text-sm transition-colors hover:bg-foreground/5">
              <span>{o.title}</span>
              <span className="rounded-full border border-border px-2 py-0.5 text-xs capitalize text-muted-foreground">{o.status}</span>
            </div>
          ))}
          {opList.length === 0 && (
            <p className="py-2 text-sm text-muted-foreground">
              No orders yet.{" "}
              <Link href="/new-task" className="font-medium text-foreground underline-offset-4 hover:underline">
                Ask MAKO for something
              </Link>
            </p>
          )}
        </div>
      </motion.div>

      <motion.div variants={item}>
        <LiveEvents />
      </motion.div>
    </motion.div>
  );
}
