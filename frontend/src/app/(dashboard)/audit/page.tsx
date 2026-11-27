"use client";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";

export default function AuditPage() {
  const { data } = useQuery({ queryKey: ["audit"], queryFn: async () => (await api.get("/api/v1/audit")).data });
  const events = Array.isArray(data) ? data : [];
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold leading-tight tracking-tight">Audit Log</h1>
        <p className="text-muted-foreground">Complete execution and financial history.</p>
      </div>
      <div className="space-y-2">
        {events.map((e: { id: string; actor: string; action: string; target?: string | null; created_at: string }) => (
          <Card key={e.id} className="bg-card border-border">
            <CardContent className="py-3 text-sm flex justify-between">
              <span>{e.actor} → {e.action} {e.target}</span>
              <span className="text-muted-foreground">{e.created_at}</span>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
