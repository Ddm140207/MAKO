"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function ApprovalsPage() {
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ["approvals"], queryFn: async () => (await api.get("/api/v1/approvals")).data });
  const approvals = Array.isArray(data) ? data : [];
  const approve = useMutation({ mutationFn: async (id: string) => api.post(`/api/v1/approvals/${id}/approve`), onSuccess: () => qc.invalidateQueries({ queryKey: ["approvals"] }) });
  const reject = useMutation({ mutationFn: async (id: string) => api.post(`/api/v1/approvals/${id}/reject`), onSuccess: () => qc.invalidateQueries({ queryKey: ["approvals"] }) });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold leading-tight tracking-tight">Approvals</h1>
        <p className="text-muted-foreground">Human approval workflows for consequential actions.</p>
      </div>
      <div className="space-y-3">
        {approvals.map((a: { id: string; status: string; reason?: string }) => (
          <Card key={a.id} className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">Approval {a.id.slice(0, 8)}</CardTitle>
              <Badge variant="secondary">{a.status}</Badge>
            </CardHeader>
            <CardContent className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">{a.reason}</span>
              {a.status === "pending" && (
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => approve.mutate(a.id)}>Approve</Button>
                  <Button size="sm" variant="secondary" onClick={() => reject.mutate(a.id)}>Reject</Button>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
