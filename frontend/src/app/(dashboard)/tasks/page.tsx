"use client";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ListChecks, RotateCcw, X } from "lucide-react";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { EmptyState, Item, PageHeader, SkeletonRows, Stagger, StatusPill, agentName } from "@/components/ui-kit";
import { cn } from "@/lib/utils";
import type { Task } from "@/types";
import { useLang } from "@/components/providers/language-provider";

type Filter = "all" | "active" | "done" | "problem";
const matches = (t: Task, f: Filter) =>
  f === "all" ||
  (f === "active" && ["pending", "running", "queued", "approval_required"].includes(t.status)) ||
  (f === "done" && t.status === "completed") ||
  (f === "problem" && ["failed", "cancelled"].includes(t.status));

export default function TasksPage() {
  const { t } = useLang();
  const qc = useQueryClient();
  const [filter, setFilter] = useState<Filter>("all");
  const { data, isLoading } = useQuery({ queryKey: ["tasks"], queryFn: async () => (await api.get("/api/v1/tasks")).data, refetchInterval: 5000 });
  const tasks: Task[] = Array.isArray(data) ? data : [];
  const shown = tasks.filter((t) => matches(t, filter));

  const FILTERS: ReadonlyArray<{ key: Filter; label: string }> = [
    { key: "all", label: t("shell.tasks.filter.all", "All") },
    { key: "active", label: t("shell.tasks.filter.active", "In progress") },
    { key: "done", label: t("shell.tasks.filter.done", "Done") },
    { key: "problem", label: t("shell.tasks.filter.problem", "With issues") },
  ];

  const refresh = () => qc.invalidateQueries({ queryKey: ["tasks"] });
  const retry = useMutation({ mutationFn: async (id: string) => api.post(`/api/v1/tasks/${id}/retry`), onSuccess: refresh });
  const cancel = useMutation({ mutationFn: async (id: string) => api.post(`/api/v1/tasks/${id}/cancel`), onSuccess: refresh });

  return (
    <Stagger className="space-y-6">
      <Item>
        <PageHeader title={t("shell.tasks.title", "Tasks")} subtitle={t("shell.tasks.subtitle", "The steps MAKO is working on, one by one.")} />
      </Item>

      <Item className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setFilter(f.key)}
            className={cn("rounded-full px-3.5 py-1.5 text-sm transition-colors", filter === f.key ? "bg-foreground text-background" : "border border-border text-muted-foreground hover:text-foreground")}
          >
            {f.label}
            <span className="ml-1.5 opacity-60">{tasks.filter((t) => matches(t, f.key)).length}</span>
          </button>
        ))}
      </Item>

      {isLoading ? (
        <SkeletonRows n={5} />
      ) : shown.length === 0 ? (
        <Item>
          <EmptyState
            icon={ListChecks}
            title={tasks.length ? t("shell.tasks.empty.filtered.title", "Nothing here") : t("shell.tasks.empty.noTasks.title", "No tasks yet")}
            text={tasks.length ? t("shell.tasks.empty.filtered.text", "Try another filter.") : t("shell.tasks.empty.noTasks.text", "Ask MAKO for something and its steps will appear here.")}
            href={tasks.length ? undefined : "/new-task"}
            cta={t("shell.tasks.cta", "Make a request")}
          />
        </Item>
      ) : (
        <Item className="liquid-glass divide-y divide-border overflow-hidden rounded-2xl">
          {shown.map((task) => (
            <div key={task.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4 transition-colors hover:bg-foreground/[0.03]">
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{task.title}</p>
                <p className="text-xs text-muted-foreground">{agentName(task.assigned_agent)}</p>
              </div>
              <StatusPill status={task.status} />
              <div className="flex gap-2">
                {(task.status === "failed" || task.status === "cancelled") && (
                  <Button size="sm" variant="secondary" className="gap-1.5" onClick={() => retry.mutate(task.id)}>
                    <RotateCcw className="h-3.5 w-3.5" /> {t("shell.tasks.retry", "Retry")}
                  </Button>
                )}
                {!["completed", "cancelled", "failed"].includes(task.status) && (
                  <Button size="sm" variant="ghost" className="gap-1.5 text-muted-foreground" onClick={() => cancel.mutate(task.id)}>
                    <X className="h-3.5 w-3.5" /> {t("shell.tasks.stop", "Stop")}
                  </Button>
                )}
              </div>
            </div>
          ))}
        </Item>
      )}
    </Stagger>
  );
}
