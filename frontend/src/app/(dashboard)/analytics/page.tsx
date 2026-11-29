"use client";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { AlertTriangle, Briefcase, CheckCircle2, ListChecks } from "lucide-react";
import { api } from "@/lib/api";
import { CountUp, Item, PageHeader, Panel, Sk, Stagger } from "@/components/ui-kit";
import { useLang } from "@/components/providers/language-provider";
import type { Task } from "@/types";

export default function AnalyticsPage() {
  const { t } = useLang();
  const { data: tasks, isLoading: l1 } = useQuery({ queryKey: ["tasks"], queryFn: async () => (await api.get("/api/v1/tasks")).data });
  const { data: ops, isLoading: l2 } = useQuery({ queryKey: ["operations"], queryFn: async () => (await api.get("/api/v1/operations")).data });
  const taskList: Task[] = Array.isArray(tasks) ? tasks : [];
  const o = Array.isArray(ops) ? ops : [];
  const done = taskList.filter((x) => x.status === "completed").length;
  const failed = taskList.filter((x) => x.status === "failed").length;
  const loading = l1 || l2;
  const rate = taskList.length ? Math.round((done / taskList.length) * 100) : 0;

  const stats = [
    { label: t("system.analytics.orders", "Orders"), value: o.length, icon: Briefcase },
    { label: t("system.analytics.tasks", "Tasks"), value: taskList.length, icon: ListChecks },
    { label: t("system.analytics.completed", "Completed"), value: done, icon: CheckCircle2 },
    { label: t("system.analytics.failed", "Failed"), value: failed, icon: AlertTriangle },
  ];

  return (
    <Stagger className="space-y-6">
      <Item>
        <PageHeader title={t("system.analytics.title", "Reports")} subtitle={t("system.analytics.subtitle", "How MAKO is doing, at a glance.")} />
      </Item>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <Item key={label}>
            <div className="liquid-glass rounded-2xl p-5">
              <div className="flex items-center justify-between text-muted-foreground">
                <span className="text-sm">{label}</span>
                <Icon className="h-4 w-4" />
              </div>
              <div className="mt-3 text-4xl font-semibold tabular-nums tracking-tight">
                {loading ? <Sk className="h-10 w-16" /> : <CountUp value={value} />}
              </div>
            </div>
          </Item>
        ))}
      </div>
      <Item>
        <Panel title={t("system.analytics.successRate", "Success rate")} hint={t("system.analytics.successRateHint", "Percentage of tasks that finished without problems.")}>
          <div className="flex items-end justify-between">
            <span className="text-4xl font-semibold tabular-nums">
              <CountUp value={rate} />%
            </span>
            <span className="text-sm text-muted-foreground">{done} {t("system.analytics.of", "of")} {taskList.length} {t("system.analytics.tasksLower", "tasks")}</span>
          </div>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-foreground/10">
            <motion.div className="h-full rounded-full bg-foreground" initial={{ width: 0 }} animate={{ width: `${rate}%` }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }} />
          </div>
        </Panel>
      </Item>
    </Stagger>
  );
}
