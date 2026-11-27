"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { Task } from "@/types";

export default function TasksPage() {
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ["tasks"], queryFn: async () => (await api.get("/api/v1/tasks")).data });
  const tasks = Array.isArray(data) ? data : [];

  const retry = useMutation({
    mutationFn: async (id: string) => api.post(`/api/v1/tasks/${id}/retry`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["tasks"] }),
  });

  const cancel = useMutation({
    mutationFn: async (id: string) => api.post(`/api/v1/tasks/${id}/cancel`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["tasks"] }),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold leading-tight tracking-tight">Task Center</h1>
        <p className="text-muted-foreground">Generated tasks, dependencies, statuses and execution history.</p>
      </div>
      <Card className="bg-card border-border">
        <CardHeader><CardTitle>Tasks</CardTitle></CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Agent</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Tools</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tasks.map((t: Task & { retry_count?: number }) => (
                <TableRow key={t.id}>
                  <TableCell className="font-medium">{t.title}</TableCell>
                  <TableCell className="text-muted-foreground">{t.assigned_agent || "-"}</TableCell>
                  <TableCell><Badge variant="secondary">{t.status}</Badge></TableCell>
                  <TableCell className="text-muted-foreground text-xs">{(t.tool_permissions || []).join(", ") || "-"}</TableCell>
                  <TableCell className="flex gap-2">
                    {(t.status === "failed" || t.status === "cancelled") && (
                      <Button size="sm" variant="secondary" onClick={() => retry.mutate(t.id)}>Retry</Button>
                    )}
                    {!["completed", "cancelled", "failed"].includes(t.status) && (
                      <Button size="sm" variant="destructive" onClick={() => cancel.mutate(t.id)}>Cancel</Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {tasks.length === 0 && <p className="p-6 text-muted-foreground text-sm">No tasks yet.</p>}
        </CardContent>
      </Card>
    </div>
  );
}
