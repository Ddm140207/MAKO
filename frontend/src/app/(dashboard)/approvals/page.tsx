"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Check, ShieldCheck, X } from "lucide-react";
import { api } from "@/lib/api";
import { useLang } from "@/components/providers/language-provider";
import { Button } from "@/components/ui/button";
import { EmptyState, Item, PageHeader, SkeletonRows, Stagger, StatusPill } from "@/components/ui-kit";

type Approval = { id: string; status: string; reason?: string };

export default function ApprovalsPage() {
  const { t } = useLang();
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ["approvals"], queryFn: async () => (await api.get("/api/v1/approvals")).data, refetchInterval: 8000 });
  const all: Approval[] = Array.isArray(data) ? data : [];
  const pending = all.filter((a) => a.status === "pending");
  const decided = all.filter((a) => a.status !== "pending");

  const refresh = () => qc.invalidateQueries({ queryKey: ["approvals"] });
  const approve = useMutation({ mutationFn: async (id: string) => api.post(`/api/v1/approvals/${id}/approve`), onSuccess: refresh });
  const reject = useMutation({ mutationFn: async (id: string) => api.post(`/api/v1/approvals/${id}/reject`), onSuccess: refresh });

  return (
    <Stagger className="space-y-6">
      <Item>
        <PageHeader title={t("trade.approvals.title", "Pending approval")} subtitle={t("trade.approvals.subtitle", "MAKO never moves money or commits to anything without asking you first.")} />
      </Item>

      {isLoading ? (
        <SkeletonRows n={2} />
      ) : pending.length === 0 ? (
        <Item>
          <EmptyState icon={ShieldCheck} title={t("trade.approvals.emptyTitle", "All caught up")} text={t("trade.approvals.emptyText", "When MAKO needs a decision from you, such as a payment, it will show up here.")} />
        </Item>
      ) : (
        <div className="space-y-3">
          {pending.map((a) => (
            <Item key={a.id}>
              <div className="liquid-glass flex flex-wrap items-center justify-between gap-4 rounded-2xl border-foreground/20 p-5">
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-muted-foreground">{t("trade.approvals.makoAsks", "MAKO asks")}</p>
                  <p className="mt-1 text-lg font-medium leading-snug">{a.reason || t("trade.approvals.defaultReason", "Please review this action.")}</p>
                </div>
                <div className="flex gap-2">
                  <Button variant="secondary" className="gap-1.5" onClick={() => reject.mutate(a.id)} disabled={reject.isPending || approve.isPending}>
                    <X className="h-4 w-4" /> {t("trade.approvals.reject", "Reject")}
                  </Button>
                  <Button className="gap-1.5" onClick={() => approve.mutate(a.id)} disabled={reject.isPending || approve.isPending}>
                    <Check className="h-4 w-4" /> {t("trade.approvals.approve", "Approve")}
                  </Button>
                </div>
              </div>
            </Item>
          ))}
        </div>
      )}

      {decided.length > 0 && (
        <Item>
          <h2 className="mb-3 text-sm font-medium text-muted-foreground">{t("trade.approvals.previousDecisions", "Previous decisions")}</h2>
          <div className="liquid-glass divide-y divide-border overflow-hidden rounded-2xl">
            {decided.map((a) => (
              <div key={a.id} className="flex items-center justify-between gap-4 px-5 py-3 text-sm">
                <span className="truncate text-muted-foreground">{a.reason || t("trade.approvals.defaultAction", "Action")}</span>
                <StatusPill status={a.status} />
              </div>
            ))}
          </div>
        </Item>
      )}
    </Stagger>
  );
}