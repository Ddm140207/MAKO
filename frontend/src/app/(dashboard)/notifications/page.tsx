"use client";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function NotificationsPage() {
  const { data, refetch } = useQuery({ queryKey: ["notifications"], queryFn: async () => (await api.get("/api/v1/notifications")).data });
  const items = Array.isArray(data) ? data : [];
  async function markRead(id: string) {
    await api.post(`/api/v1/notifications/${id}/read`);
    refetch();
  }
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold leading-tight tracking-tight">Notifications</h1>
        <p className="text-muted-foreground">Task, approval, and financial alerts.</p>
      </div>
      <div className="space-y-2">
        {items.map((n: { id: string; kind: string; title: string; body: string; read: boolean; created_at: string }) => (
          <Card key={n.id} className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">{n.title}</CardTitle>
              {!n.read && <Button size="sm" onClick={() => markRead(n.id)}>Mark read</Button>}
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              <div>{n.kind}</div>
              <div>{n.body}</div>
              <div className="text-xs mt-1">{n.created_at}</div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
