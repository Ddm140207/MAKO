"use client";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Operation } from "@/types";

export default function OperationsPage() {
  const { data } = useQuery({ queryKey: ["operations"], queryFn: async () => (await api.get("/api/v1/operations")).data });
  const ops = Array.isArray(data) ? data : [];
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold leading-tight tracking-tight">Operations</h1>
        <p className="text-muted-foreground">Ongoing and completed commercial operations.</p>
      </div>
      <div className="space-y-3">
        {ops.map((o: Operation) => (
          <Card key={o.id} className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">{o.title}</CardTitle>
              <Badge variant="secondary">{o.status}</Badge>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">{o.created_at}</CardContent>
          </Card>
        ))}
        {ops.length === 0 && <p className="text-muted-foreground text-sm">No operations yet. Create one from New Task.</p>}
      </div>
    </div>
  );
}
