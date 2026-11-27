"use client";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import LiveEvents from "@/components/live-events";
import type { Task, Operation } from "@/types";

export default function OverviewPage() {
  const ops = useQuery({ queryKey: ["operations"], queryFn: async () => (await api.get("/api/v1/operations")).data });
  const tasks = useQuery({ queryKey: ["tasks"], queryFn: async () => (await api.get("/api/v1/tasks")).data });
  const integ = useQuery({ queryKey: ["integrations"], queryFn: async () => (await api.get("/api/v1/integrations/status")).data });

  const taskList = Array.isArray(tasks.data) ? tasks.data : [];
  const opList = Array.isArray(ops.data) ? ops.data : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold leading-tight tracking-tight">Overview</h1>
        <p className="text-muted-foreground">Workspace activity, active operations and pending decisions.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-card border-border">
          <CardHeader><CardTitle className="text-sm text-muted-foreground">Operations</CardTitle></CardHeader>
          <CardContent><div className="text-3xl font-semibold">{opList.length}</div></CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardHeader><CardTitle className="text-sm text-muted-foreground">Tasks</CardTitle></CardHeader>
          <CardContent><div className="text-3xl font-semibold">{taskList.length}</div></CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardHeader><CardTitle className="text-sm text-muted-foreground">Completed</CardTitle></CardHeader>
          <CardContent><div className="text-3xl font-semibold">{taskList.filter((t: Task) => t.status === "completed").length}</div></CardContent>
        </Card>
      </div>
      <Card className="bg-card border-border">
        <CardHeader><CardTitle>Integrations</CardTitle></CardHeader>
        <CardContent className="flex gap-3 flex-wrap">
          {integ.data && Object.entries(integ.data as Record<string, { configured?: boolean }>).map(([k, v]) => (
            <Badge key={k} variant={v?.configured ? "default" : "secondary"} className="capitalize">
              {k}: {v?.configured ? "configured" : "not configured"}
            </Badge>
          ))}
        </CardContent>
      </Card>
      <LiveEvents />
      <Card className="bg-card border-border">
        <CardHeader><CardTitle>Recent Operations</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-2">
            {opList.slice(0, 8).map((o: Operation) => (
              <div key={o.id} className="flex justify-between text-sm border-b border-border pb-2">
                <span>{o.title}</span>
                <span className="text-muted-foreground">{o.status}</span>
              </div>
            ))}
            {opList.length === 0 && <p className="text-muted-foreground text-sm">No operations yet.</p>}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
