"use client";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Clock, ListChecks, Plug } from "lucide-react";
import { api } from "@/lib/api";
import LiveEvents from "@/components/live-events";
import { usePendingApprovals } from "@/components/section-tabs";
import { CountUp, Sk, SkeletonRows, StatusPill } from "@/components/ui-kit";
import { useMe } from "@/hooks/use-me";
import type { Task, Operation } from "@/types";

const CONNECTION_LABELS: Record<string, string> = {
  firecrawl: "Búsqueda de proveedores",
  elevenlabs: "Llamadas de voz",
  solana: "Pagos (USDC)",
  email: "Correo",
};

const item = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const } } };

export default function OverviewPage() {
  const ops = useQuery({ queryKey: ["operations"], queryFn: async () => (await api.get("/api/v1/operations")).data });
  const tasks = useQuery({ queryKey: ["tasks"], queryFn: async () => (await api.get("/api/v1/tasks")).data });
  const integ = useQuery({ queryKey: ["integrations"], queryFn: async () => (await api.get("/api/v1/integrations/status")).data });
  const pending = usePendingApprovals();
  const { firstName } = useMe();
  const loading = ops.isLoading || tasks.isLoading;

  const taskList: Task[] = Array.isArray(tasks.data) ? tasks.data : [];
  const opList: Operation[] = Array.isArray(ops.data) ? ops.data : [];
  const running = taskList.filter((t) => t.status === "running" || t.status === "pending").length;
  const done = taskList.filter((t) => t.status === "completed").length;
  const connections = integ.data ? Object.entries(integ.data as Record<string, { configured?: boolean }>) : [];
  const missing = connections.filter(([, v]) => !v?.configured).length;

  const stats = [
    { label: "En curso", value: running, icon: Clock },
    { label: "Listas", value: done, icon: CheckCircle2 },
    { label: "Pedidos", value: opList.length, icon: ListChecks },
  ];

  return (
    <motion.div className="space-y-6" initial="hidden" animate="show" transition={{ staggerChildren: 0.08 }}>
      <motion.div variants={item}>
        <h1 className="text-3xl font-semibold tracking-tight">{firstName ? `Hola, ${firstName}` : "Resumen"}</h1>
        <p className="text-muted-foreground">Esto es lo que está pasando con tu negocio.</p>
      </motion.div>

      {/* The one thing that needs a human */}
      <motion.div variants={item}>
        <Link
          href="/approvals"
          className="liquid-glass group flex items-center justify-between gap-4 rounded-2xl p-5 transition-transform duration-200 hover:-translate-y-0.5"
        >
          <div>
            <p className="text-sm text-muted-foreground">Esperando tu respuesta</p>
            <p className="mt-1 text-xl font-semibold">
              {pending > 0 ? `${pending} ${pending === 1 ? "decisión espera" : "decisiones esperan"} tu aprobación` : "No hay nada pendiente por ahora"}
            </p>
          </div>
          {pending > 0 && (
            <span className="flex items-center gap-2 text-sm font-medium">
              Revisar <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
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
              {loading ? <Sk className="h-10 w-16" /> : <CountUp value={value} />}
            </div>
          </motion.div>
        ))}
      </div>

      <motion.div variants={item} className="liquid-glass rounded-2xl p-5">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Plug className="h-4 w-4 text-muted-foreground" />
            <h2 className="text-sm font-medium">Conexiones</h2>
          </div>
          {missing > 0 && (
            <Link href="/integrations" className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
              {missing} por configurar
            </Link>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {integ.isLoading && [0, 1, 2, 3].map((i) => <Sk key={i} className="h-7 w-36 rounded-full" />)}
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
              {v?.configured ? "" : " · sin configurar"}
            </span>
          ))}
        </div>
      </motion.div>

      <motion.div variants={item} className="liquid-glass rounded-2xl p-5">
        <h2 className="mb-4 text-sm font-medium">Últimos pedidos</h2>
        {ops.isLoading && <SkeletonRows n={3} />}
        <div className="space-y-1">
          {opList.slice(0, 6).map((o) => (
            <div key={o.id} className="flex items-center justify-between rounded-lg px-2 py-2 text-sm transition-colors hover:bg-foreground/5">
              <span>{o.title}</span>
              <StatusPill status={o.status} />
            </div>
          ))}
          {!ops.isLoading && opList.length === 0 && (
            <p className="py-2 text-sm text-muted-foreground">
              Aún no hay pedidos.{" "}
              <Link href="/new-task" className="font-medium text-foreground underline-offset-4 hover:underline">
                Pídele algo a MAKO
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
