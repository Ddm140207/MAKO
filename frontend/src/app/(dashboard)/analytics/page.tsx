"use client";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Task } from "@/types";

export default function AnalyticsPage() {
  const { data: tasks } = useQuery({ queryKey: ["tasks"], queryFn: async () => (await api.get("/api/v1/tasks")).data });
  const { data: ops } = useQuery({ queryKey: ["operations"], queryFn: async () => (await api.get("/api/v1/operations")).data });
  const t = Array.isArray(tasks) ? tasks : [];
  const o = Array.isArray(ops) ? ops : [];
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold leading-tight tracking-tight">Analytics</h1>
        <p className="text-muted-foreground">Operational performance, procurement savings, agent activity and financial metrics.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-card border-border"><CardHeader><CardTitle className="text-sm text-muted-foreground">Tasks</CardTitle></CardHeader><CardContent className="text-2xl">{t.length}</CardContent></Card>
        <Card className="bg-card border-border"><CardHeader><CardTitle className="text-sm text-muted-foreground">Completed</CardTitle></CardHeader><CardContent className="text-2xl">{t.filter((x: Task)=>x.status==="completed").length}</CardContent></Card>
        <Card className="bg-card border-border"><CardHeader><CardTitle className="text-sm text-muted-foreground">Operations</CardTitle></CardHeader><CardContent className="text-2xl">{o.length}</CardContent></Card>
        <Card className="bg-card border-border"><CardHeader><CardTitle className="text-sm text-muted-foreground">Failed tasks</CardTitle></CardHeader><CardContent className="text-2xl">{t.filter((x: Task)=>x.status==="failed").length}</CardContent></Card>
      </div>
    </div>
  );
}
