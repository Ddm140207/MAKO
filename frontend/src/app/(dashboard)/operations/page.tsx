"use client";
import { useQuery } from "@tanstack/react-query";
import { Briefcase } from "lucide-react";
import { api } from "@/lib/api";
import { EmptyState, Item, PageHeader, Stagger, StatusPill, timeAgo } from "@/components/ui-kit";
import type { Operation } from "@/types";

export default function OperationsPage() {
  const { data } = useQuery({ queryKey: ["operations"], queryFn: async () => (await api.get("/api/v1/operations")).data, refetchInterval: 8000 });
  const ops: Operation[] = Array.isArray(data) ? data : [];

  return (
    <Stagger className="space-y-6">
      <Item>
        <PageHeader title="Orders" subtitle="Each request you made, from start to finish." />
      </Item>
      {ops.length === 0 ? (
        <Item>
          <EmptyState icon={Briefcase} title="No orders yet" text="When you ask MAKO for something, it shows up here." href="/new-task" cta="Make a request" />
        </Item>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {ops.map((o) => (
            <Item key={o.id}>
              <div className="liquid-glass flex h-full flex-col justify-between gap-6 rounded-2xl p-5 transition-transform duration-200 hover:-translate-y-0.5">
                <p className="font-medium leading-snug">{o.title}</p>
                <div className="flex items-center justify-between">
                  <StatusPill status={o.status} />
                  <span className="text-xs text-muted-foreground">{timeAgo(o.created_at)}</span>
                </div>
              </div>
            </Item>
          ))}
        </div>
      )}
    </Stagger>
  );
}
