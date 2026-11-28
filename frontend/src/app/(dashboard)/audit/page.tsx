"use client";
import { useQuery } from "@tanstack/react-query";
import { ScrollText } from "lucide-react";
import { api } from "@/lib/api";
import { EmptyState, Item, PageHeader, SkeletonRows, Stagger, shortAddress } from "@/components/ui-kit";

type AuditEvent = { id: string; actor: string; action: string; target?: string | null; created_at: string };

const ACTIONS: Record<string, string> = {
  "workspace.created": "Se creó el espacio de trabajo",
  "transfer.approval_required": "Un pago necesitó aprobación",
  "approval.approved": "Se aprobó una solicitud",
  "approval.rejected": "Se rechazó una solicitud",
  "transfer.submitted": "Se envió un pago",
};

export default function AuditPage() {
  const { data, isLoading } = useQuery({ queryKey: ["audit"], queryFn: async () => (await api.get("/api/v1/audit")).data });
  const events: AuditEvent[] = Array.isArray(data) ? data : [];

  return (
    <Stagger className="space-y-6">
      <Item>
        <PageHeader title="Registro de actividad" subtitle="Todo lo que pasó en tu cuenta, quién lo hizo y cuándo." />
      </Item>
      {isLoading ? (
        <SkeletonRows n={6} />
      ) : events.length === 0 ? (
        <Item>
          <EmptyState icon={ScrollText} title="Todavía no hay actividad" text="Aquí quedará el historial de cada acción y cada pago." />
        </Item>
      ) : (
        <Item className="liquid-glass divide-y divide-border overflow-hidden rounded-2xl">
          {events.map((e) => (
            <div key={e.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-5 py-3 text-sm">
              <div className="min-w-0">
                <p className="font-medium">{ACTIONS[e.action] ?? e.action}</p>
                <p className="truncate text-xs text-muted-foreground">
                  por {shortAddress(e.actor)}
                  {e.target ? ` · ${shortAddress(e.target)}` : ""}
                </p>
              </div>
              <span className="text-xs text-muted-foreground">{new Date(e.created_at).toLocaleString("es-CR", { dateStyle: "medium", timeStyle: "short" })}</span>
            </div>
          ))}
        </Item>
      )}
    </Stagger>
  );
}
