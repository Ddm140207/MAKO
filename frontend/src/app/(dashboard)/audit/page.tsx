"use client";
import { useQuery } from "@tanstack/react-query";
import { ScrollText } from "lucide-react";
import { api } from "@/lib/api";
import { EmptyState, Item, PageHeader, SkeletonRows, Stagger, shortAddress } from "@/components/ui-kit";
import { useLang } from "@/components/providers/language-provider";

type AuditEvent = { id: string; actor: string; action: string; target?: string | null; created_at: string };

export default function AuditPage() {
  const { t } = useLang();
  const { data, isLoading } = useQuery({ queryKey: ["audit"], queryFn: async () => (await api.get("/api/v1/audit")).data });
  const events: AuditEvent[] = Array.isArray(data) ? data : [];

  const ACTIONS: Record<string, string> = {
    "workspace.created": t("system.audit.workspaceCreated", "The workspace was created"),
    "transfer.approval_required": t("system.audit.approvalRequired", "A payment needed approval"),
    "approval.approved": t("system.audit.approvalApproved", "A request was approved"),
    "approval.rejected": t("system.audit.approvalRejected", "A request was rejected"),
    "transfer.submitted": t("system.audit.transferSubmitted", "A payment was sent"),
  };

  return (
    <Stagger className="space-y-6">
      <Item>
        <PageHeader title={t("system.audit.title", "Activity log")} subtitle={t("system.audit.subtitle", "Everything that happened in your account, who did it and when.")} />
      </Item>
      {isLoading ? (
        <SkeletonRows n={6} />
      ) : events.length === 0 ? (
        <Item>
          <EmptyState icon={ScrollText} title={t("system.audit.empty", "No activity yet")} text={t("system.audit.emptyHint", "A history of every action and every payment will appear here.")} />
        </Item>
      ) : (
        <Item className="liquid-glass divide-y divide-border overflow-hidden rounded-2xl">
          {events.map((e) => (
            <div key={e.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-5 py-3 text-sm">
              <div className="min-w-0">
                <p className="font-medium">{ACTIONS[e.action] ?? e.action}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {t("system.audit.by", "by")} {shortAddress(e.actor)}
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
