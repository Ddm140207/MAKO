"use client";
import { useState } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, CircleDollarSign, Lock, Plus, Search, Wallet as WalletIcon } from "lucide-react";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CountUp, EmptyState, Item, PageHeader, Panel, Stagger, StatusPill, shortAddress } from "@/components/ui-kit";
import type { Wallet, Transaction } from "@/types";

const walletSchema = z.object({ label: z.string().min(1, "Give it a name"), address: z.string().min(32, "That doesn't look like a Solana address") });
const checkSchema = z.object({ address: z.string().min(32, "That doesn't look like a Solana address") });
const holdSchema = z.object({ amount_usd: z.number({ message: "Enter an amount" }).min(0.01, "Enter an amount"), counterparty: z.string().min(1, "Who is it for?") });

type Escrow = { id: string; amount_usd: number; status: string; counterparty?: string };

export default function TreasuryPage() {
  const qc = useQueryClient();
  const [addingWallet, setAddingWallet] = useState(false);
  const [checked, setChecked] = useState<{ usdc?: number; error?: string } | null>(null);

  const { data: status } = useQuery({ queryKey: ["sol-status"], queryFn: async () => (await api.get("/api/v1/treasury/status")).data });
  const { data: wallets } = useQuery({ queryKey: ["wallets"], queryFn: async () => (await api.get("/api/v1/treasury/wallets")).data });
  const { data: txs } = useQuery({ queryKey: ["txs"], queryFn: async () => (await api.get("/api/v1/treasury/transactions")).data });
  const { data: escrows } = useQuery({ queryKey: ["escrows"], queryFn: async () => (await api.get("/api/v1/treasury/escrows")).data });

  const walletList: Wallet[] = Array.isArray(wallets) ? wallets : [];
  const txList: Transaction[] = Array.isArray(txs) ? txs : [];
  const escrowList: Escrow[] = Array.isArray(escrows) ? escrows : [];
  const total = walletList.reduce((sum, w) => sum + (w.usdc ?? 0), 0);
  const testNet = String(status?.rpc_url ?? "").includes("devnet");
  const canPay = Boolean(status?.signer_configured);

  const walletForm = useForm<z.infer<typeof walletSchema>>({ resolver: zodResolver(walletSchema), defaultValues: { label: "", address: "" } });
  const checkForm = useForm<z.infer<typeof checkSchema>>({ resolver: zodResolver(checkSchema), defaultValues: { address: "" } });
  const holdForm = useForm<z.infer<typeof holdSchema>>({ resolver: zodResolver(holdSchema), defaultValues: { counterparty: "" } });

  const addWallet = useMutation({
    mutationFn: async (v: z.infer<typeof walletSchema>) => api.post("/api/v1/treasury/wallets", v),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["wallets"] });
      walletForm.reset();
      setAddingWallet(false);
    },
  });
  const hold = useMutation({
    mutationFn: async (v: z.infer<typeof holdSchema>) => api.post("/api/v1/treasury/escrow", { ...v, amount_sol: 0 }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["escrows"] });
      holdForm.reset({ counterparty: "" });
    },
  });
  const release = useMutation({
    mutationFn: async (id: string) => api.post(`/api/v1/treasury/escrow/${id}/release`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["escrows"] }),
  });

  async function check(v: z.infer<typeof checkSchema>) {
    try {
      const { data } = await api.get(`/api/v1/treasury/balance/${v.address}`);
      setChecked(data);
    } catch {
      setChecked({ error: "Could not check that address" });
    }
  }

  return (
    <Stagger className="space-y-6">
      <Item>
        <PageHeader title="Money" subtitle="Your balance and every payment MAKO makes. Payments always wait for your OK." />
      </Item>

      <div className="grid gap-4 md:grid-cols-3">
        <Item className="md:col-span-2">
          <div className="liquid-glass flex h-full flex-col justify-between gap-6 rounded-2xl p-6">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-sm">Total balance</span>
              <CircleDollarSign className="h-4 w-4" />
            </div>
            <div>
              <div className="text-5xl font-semibold tabular-nums tracking-tight">
                <CountUp value={total} decimals={2} /> <span className="text-2xl text-muted-foreground">USDC</span>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                {testNet ? "Test network: this is practice money, not real funds." : "Live network."}
              </p>
            </div>
          </div>
        </Item>
        <Item>
          <div className="liquid-glass flex h-full flex-col gap-3 rounded-2xl p-6">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Lock className="h-4 w-4" /> Payments
            </div>
            <p className="text-lg font-medium">{canPay ? "Ready to send" : "Not connected yet"}</p>
            <p className="text-sm text-muted-foreground">
              {canPay ? "MAKO can send USDC once you approve." : "MAKO can't send money until a payment wallet is connected."}
            </p>
            {!canPay && (
              <Link href="/integrations" className="mt-auto flex items-center gap-1 text-sm font-medium hover:underline">
                Connect it <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </Item>
      </div>

      <Item>
        <Panel
          title="Wallets"
          action={
            <Button size="sm" variant="secondary" className="gap-1.5" onClick={() => setAddingWallet((v) => !v)}>
              <Plus className="h-3.5 w-3.5" /> Add wallet
            </Button>
          }
        >
          <AnimatePresence initial={false}>
            {addingWallet && (
              <motion.form
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                onSubmit={walletForm.handleSubmit((v) => addWallet.mutate(v))}
                className="mb-4 grid gap-3 overflow-hidden sm:grid-cols-[1fr_2fr_auto] sm:items-end"
                noValidate
              >
                <div className="space-y-1.5">
                  <Label>Name</Label>
                  <Input placeholder="Main wallet" className="h-10" {...walletForm.register("label")} />
                  {walletForm.formState.errors.label && <p className="text-xs text-destructive">{walletForm.formState.errors.label.message}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label>Solana address</Label>
                  <Input placeholder="Paste the wallet address" className="h-10 font-mono text-xs" {...walletForm.register("address")} />
                  {walletForm.formState.errors.address && <p className="text-xs text-destructive">{walletForm.formState.errors.address.message}</p>}
                </div>
                <Button type="submit" className="h-10" disabled={addWallet.isPending}>Save</Button>
              </motion.form>
            )}
          </AnimatePresence>
          {walletList.length === 0 ? (
            <EmptyState icon={WalletIcon} title="No wallets yet" text="Add the wallet MAKO should watch, to see its balance here." />
          ) : (
            <div className="divide-y divide-border">
              {walletList.map((w) => (
                <div key={w.id} className="flex items-center justify-between gap-4 py-3">
                  <div>
                    <p className="font-medium">{w.label}</p>
                    <p className="font-mono text-xs text-muted-foreground">{shortAddress(w.address)}</p>
                  </div>
                  <p className="tabular-nums">{w.usdc ?? "–"} <span className="text-sm text-muted-foreground">USDC</span></p>
                </div>
              ))}
            </div>
          )}
          <form onSubmit={checkForm.handleSubmit(check)} className="mt-5 flex flex-wrap items-center gap-2 border-t border-border pt-4" noValidate>
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input placeholder="Check the balance of any address" className="h-9 min-w-56 flex-1 font-mono text-xs" {...checkForm.register("address")} />
            <Button type="submit" size="sm" variant="secondary">Check</Button>
            {checkForm.formState.errors.address && <p className="w-full text-xs text-destructive">{checkForm.formState.errors.address.message}</p>}
            {checked && <p className="w-full text-sm text-muted-foreground">{checked.error ? <span className="text-destructive">{checked.error}</span> : `${checked.usdc ?? 0} USDC`}</p>}
          </form>
        </Panel>
      </Item>

      <Item>
        <Panel title="Held payments" hint="Money set aside for a supplier. It is only released when you say so.">
          <form onSubmit={holdForm.handleSubmit((v) => hold.mutate(v))} className="grid gap-3 sm:grid-cols-[1fr_2fr_auto] sm:items-end" noValidate>
            <div className="space-y-1.5">
              <Label>Amount (USD)</Label>
              <Input type="number" step="0.01" placeholder="500" className="h-10" {...holdForm.register("amount_usd", { valueAsNumber: true })} />
              {holdForm.formState.errors.amount_usd && <p className="text-xs text-destructive">{holdForm.formState.errors.amount_usd.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Who is it for?</Label>
              <Input placeholder="Supplier name" className="h-10" {...holdForm.register("counterparty")} />
              {holdForm.formState.errors.counterparty && <p className="text-xs text-destructive">{holdForm.formState.errors.counterparty.message}</p>}
            </div>
            <Button type="submit" className="h-10" disabled={hold.isPending}>Hold funds</Button>
          </form>
          {escrowList.length > 0 && (
            <div className="mt-4 divide-y divide-border border-t border-border">
              {escrowList.map((e) => (
                <div key={e.id} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <p className="font-medium tabular-nums">${e.amount_usd}</p>
                    {e.counterparty && <p className="text-xs text-muted-foreground">for {e.counterparty}</p>}
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusPill status={e.status} />
                    {e.status === "funded" && (
                      <Button size="sm" variant="secondary" onClick={() => release.mutate(e.id)} disabled={release.isPending}>
                        Release
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Panel>
      </Item>

      <Item>
        <Panel title="Payment history">
          {txList.length === 0 ? (
            <p className="py-2 text-sm text-muted-foreground">No payments yet.</p>
          ) : (
            <div className="divide-y divide-border">
              {txList.map((t) => (
                <div key={t.id} className="flex items-center justify-between gap-4 py-3">
                  <div>
                    <p className="font-medium capitalize">{t.kind}</p>
                    <p className="text-xs text-muted-foreground">{t.currency}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="tabular-nums">${t.amount_usd}</span>
                    <StatusPill status={t.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Panel>
      </Item>
    </Stagger>
  );
}
