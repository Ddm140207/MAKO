"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useLang } from "@/components/providers/language-provider";

export default function SubscriptionsPage() {
  const { t } = useLang();
  const qc = useQueryClient();
  const { data: plans } = useQuery({ queryKey: ["plans"], queryFn: async () => (await api.get("/api/v1/subscriptions/plans")).data });
  const { data: current } = useQuery({ queryKey: ["subscription"], queryFn: async () => (await api.get("/api/v1/subscriptions/current")).data });
  const planList = Array.isArray(plans) ? plans : [];
  const subscribe = useMutation({
    mutationFn: async (id: string) => api.post(`/api/v1/subscriptions/subscribe?plan_id=${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["subscription"] }),
  });

  const [signature, setSignature] = useState("");
  const [verifyPlanId, setVerifyPlanId] = useState("");
  const verifyPayment = useMutation({
    mutationFn: async () => api.post("/api/v1/subscriptions/verify-payment", { transaction_signature: signature, plan_id: verifyPlanId, amount_usdc: 0 }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["subscription"] }),
  });

  const checkout = useMutation({
    mutationFn: async (plan: { id: string; price_usd: number }) =>
      api.post("/api/v1/subscriptions/checkout", { plan_id: plan.id, amount_usdc: plan.price_usd }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["subscription"] }),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold leading-tight tracking-tight">{t("system.subscriptions.title", "Plan")}</h1>
        <p className="text-muted-foreground">{t("system.subscriptions.subtitle", "Your workspace's plans and how they're billed.")}</p>
      </div>
      <Card className="bg-card border-border">
        <CardHeader><CardTitle>{t("system.subscriptions.currentPlan", "Your current plan")}</CardTitle></CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          {current ? (current.plan ? `${current.plan.name} - $${current.plan.price_usd}` : t("system.subscriptions.noPlan", "No plan")) : t("system.subscriptions.loading", "Loading...")}
        </CardContent>
      </Card>
      <Card className="bg-card border-border">
        <CardHeader><CardTitle>{t("system.subscriptions.verifyTitle", "Verify a payment on Solana")}</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-2"><Label>{t("system.subscriptions.signature", "Transaction signature")}</Label><Input value={signature} onChange={(e) => setSignature(e.target.value)} className="bg-muted border-border" /></div>
          <div className="space-y-2"><Label>{t("system.subscriptions.planId", "Plan ID")}</Label><Input value={verifyPlanId} onChange={(e) => setVerifyPlanId(e.target.value)} className="bg-muted border-border" /></div>
          <Button onClick={() => verifyPayment.mutate()} disabled={!signature || !verifyPlanId}>{t("system.subscriptions.verifyPayment", "Verify payment")}</Button>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {planList.map((p: { id: string; name: string; price_usd: number }) => (
          <Card key={p.id} className="bg-card border-border">
            <CardHeader><CardTitle>{p.name}</CardTitle></CardHeader>
            <CardContent>
              <div className="text-2xl mb-3">${p.price_usd}</div>
              <div className="flex gap-2">
                <Button onClick={() => checkout.mutate(p)}>{t("system.subscriptions.pay", "Pay")}</Button>
                <Button variant="secondary" onClick={() => subscribe.mutate(p.id)}>{t("system.subscriptions.choose", "Choose")}</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
