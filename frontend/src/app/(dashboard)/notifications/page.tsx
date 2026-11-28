"use client";
import { useQuery } from "@tanstack/react-query";
import { Bell, CheckCheck } from "lucide-react";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { EmptyState, Item, PageHeader, SkeletonRows, Stagger, timeAgo } from "@/components/ui-kit";
import { cn } from "@/lib/utils";

type Notice = { id: string; kind: string; title: string; body: string; read: boolean; created_at: string };

export default function NotificationsPage() {
  const { data, refetch, isLoading } = useQuery({ queryKey: ["notifications"], queryFn: async () => (await api.get("/api/v1/notifications")).data });
  const items: Notice[] = Array.isArray(data) ? data : [];

  async function markRead(id: string) {
    await api.post(`/api/v1/notifications/${id}/read`);
    refetch();
  }

  return (
    <Stagger className="space-y-6">
      <Item>
        <PageHeader title="Notificaciones" subtitle="Avisos sobre tareas, aprobaciones y pagos." />
      </Item>
      {isLoading ? (
        <SkeletonRows n={4} />
      ) : items.length === 0 ? (
        <Item>
          <EmptyState icon={Bell} title="No tienes notificaciones" text="Te avisaremos aquí cuando MAKO necesite algo de ti." />
        </Item>
      ) : (
        <Item className="liquid-glass divide-y divide-border overflow-hidden rounded-2xl">
          {items.map((n) => (
            <div key={n.id} className={cn("flex items-start justify-between gap-4 px-5 py-4", !n.read && "bg-foreground/[0.04]")}>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  {!n.read && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-foreground" />}
                  <p className="font-medium">{n.title}</p>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{n.body}</p>
                <p className="mt-1 text-xs text-muted-foreground">{timeAgo(n.created_at)}</p>
              </div>
              {!n.read && (
                <Button size="sm" variant="secondary" className="gap-1.5" onClick={() => markRead(n.id)}>
                  <CheckCheck className="h-3.5 w-3.5" /> Marcar como leída
                </Button>
              )}
            </div>
          ))}
        </Item>
      )}
    </Stagger>
  );
}
