"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useState } from "react";
import type { Wallet, Transaction } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function TreasuryPage() {
  const { data: status } = useQuery({ queryKey: ["sol-status"], queryFn: async () => (await api.get("/api/v1/treasury/status")).data });
  const { data: wallets } = useQuery({ queryKey: ["wallets"], queryFn: async () => (await api.get("/api/v1/treasury/wallets")).data });
  const { data: txs } = useQuery({ queryKey: ["txs"], queryFn: async () => (await api.get("/api/v1/treasury/transactions")).data });
  const { data: escrows } = useQuery({ queryKey: ["escrows"], queryFn: async () => (await api.get("/api/v1/treasury/escrows")).data });
  const qc = useQueryClient();
  const balanceSchema = z.object({ address: z.string().min(32) });
  const balanceForm = useForm<z.infer<typeof balanceSchema>>({ resolver: zodResolver(balanceSchema), defaultValues: { address: "" } });
  const [bal, setBal] = useState<unknown>(null);

  async function check(values: z.infer<typeof balanceSchema>) {
    const { data } = await api.get(`/api/v1/treasury/balance/${values.address}`);
    setBal(data);
  }

  const escrowSchema = z.object({ amount_usd: z.number().min(0.01), counterparty: z.string().min(1) });
  const escrowForm = useForm<z.infer<typeof escrowSchema>>({ resolver: zodResolver(escrowSchema), defaultValues: { amount_usd: 0, counterparty: "" } });
  const createEscrow = useMutation({
    mutationFn: async (values: z.infer<typeof escrowSchema>) => api.post("/api/v1/treasury/escrow", { ...values, amount_sol: 0 }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["escrows"] }); escrowForm.reset(); },
  });
  const releaseEscrow = useMutation({
    mutationFn: async (id: string) => api.post(`/api/v1/treasury/escrow/${id}/release`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["escrows"] }),
  });

  const walletList = Array.isArray(wallets) ? wallets : [];
  const txList = Array.isArray(txs) ? txs : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold leading-tight tracking-tight">Treasury</h1>
        <p className="text-muted-foreground">Balances, transactions, budgets, authorizations and escrow.</p>
      </div>
      <Card className="bg-card border-border">
        <CardHeader><CardTitle>Solana Status</CardTitle></CardHeader>
        <CardContent className="text-sm text-muted-foreground space-y-1">
          <div>RPC: {status?.rpc_url}</div>
          <div>Signer configured: {String(status?.signer_configured)}</div>
          <div>USDC mint: {status?.usdc_mint}</div>
        </CardContent>
      </Card>
      <Card className="bg-card border-border">
        <CardHeader><CardTitle>Check USDC Balance</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={balanceForm.handleSubmit(check)} className="flex gap-3 items-end">
            <div className="flex-1"><Input {...balanceForm.register("address")} placeholder="Solana address" className="bg-muted border-border" /></div>
            <Button type="submit">Check</Button>
          </form>
          {bal !== null && <div className="text-sm text-muted-foreground">USDC: {(bal as { usdc?: number; error?: string }).usdc} {(bal as { error?: string }).error && <span className="text-red-400">{(bal as { error?: string }).error}</span>}</div>}
        </CardContent>
      </Card>
      <Card className="bg-card border-border">
        <CardHeader><CardTitle>Wallets</CardTitle></CardHeader>
        <CardContent>
          {walletList.length === 0 && <p className="text-muted-foreground text-sm">No wallets.</p>}
          {walletList.map((w: Wallet) => (
            <div key={w.id} className="flex justify-between text-sm border-b border-border py-2">
              <span>{w.label} ({w.address})</span>
              <span>USDC {w.usdc ?? "-"}</span>
            </div>
          ))}
        </CardContent>
      </Card>
      <Card className="bg-card border-border">
        <CardHeader><CardTitle>Create Escrow</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={escrowForm.handleSubmit((values) => createEscrow.mutate(values))} className="space-y-3">
            <div className="space-y-2"><Label>Amount (USD)</Label><Input type="number" {...escrowForm.register("amount_usd", { valueAsNumber: true })} className="bg-muted border-border" /></div>
            <div className="space-y-2"><Label>Counterparty</Label><Input {...escrowForm.register("counterparty")} className="bg-muted border-border" /></div>
            <Button type="submit" disabled={createEscrow.isPending}>Fund Escrow</Button>
          </form>
          <div className="space-y-1">
            {(Array.isArray(escrows) ? escrows : []).map((e: { id: string; amount_usd: number; status: string }) => (
              <div key={e.id} className="text-sm border-b border-border py-1 flex justify-between items-center">
                <span>{e.id.slice(0, 8)} · {e.amount_usd} USD</span>
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground">{e.status}</span>
                  {e.status === "funded" && <Button size="sm" variant="secondary" onClick={() => releaseEscrow.mutate(e.id)}>Release</Button>}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="bg-card border-border">
        <CardHeader><CardTitle>Transactions</CardTitle></CardHeader>
        <CardContent>
          {txList.length === 0 && <p className="text-muted-foreground text-sm">No transactions.</p>}
          {txList.map((t: Transaction) => (
            <div key={t.id} className="text-sm border-b border-border py-2 flex justify-between">
              <span>{t.kind} {t.amount_usd} {t.currency}</span>
              <span className="text-muted-foreground">{t.status}</span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
