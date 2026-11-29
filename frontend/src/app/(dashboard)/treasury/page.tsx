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
import { EmptyState, Item, PageHeader, Panel, Sk, Stagger, StatusPill, shortAddress } from "@/components/ui-kit";
import { useLang } from "@/components/providers/language-provider";
import type { Wallet, Transaction } from "@/types";

type WalletFormValues = { label: string; address: string };
type CheckFormValues = { address: string };
type HoldFormValues = { amount_usd: number; counterparty: string };
type Escrow = { id: string; amount_usd: number; status: string; counterparty?: string };

export default function TreasuryPage() {
  const { t } = useLang();
  const qc = useQueryClient();
  const [addingWallet, setAddingWallet] = useState(false);
  const [checked, setChecked] = useState<{ usdc?: number; error?: string } | null>(null);
  const [networkMode, setNetworkMode] = useState<"test" | "real">(() => {
    if (typeof window === "undefined") return "test";
    return (localStorage.getItem("mako_network_mode") as "test" | "real") || "test";
  });

  const walletSchema = z.object({ label: z.string().min(1, t("system.treasury.nameRequired", "Give it a name")), address: z.string().min(32, t("system.treasury.invalidAddress", "That doesn't look like a Solana address")) });
  const checkSchema = z.object({ address: z.string().min(32, t("system.treasury.invalidAddress", "That doesn't look like a Solana address")) });
  const holdSchema = z.object({ amount_usd: z.number({ message: t("system.treasury.amountRequired", "Enter an amount") }).min(0.01, t("system.treasury.amountRequired", "Enter an amount")), counterparty: z.string().min(1, t("system.treasury.recipient", "Who is it for?")) });

  const { data: status } = useQuery({ queryKey: ["sol-status"], queryFn: async () => (await api.get("/api/v1/treasury/status")).data });
  const { data: wallets, isLoading: loadingWallets } = useQuery({ queryKey: ["wallets"], queryFn: async () => (await api.get("/api/v1/treasury/wallets")).data });
  const { data: txs } = useQuery({ queryKey: ["txs"], queryFn: async () => (await api.get("/api/v1/treasury/transactions")).data });
  const { data: escrows } = useQuery({ queryKey: ["escrows"], queryFn: async () => (await api.get("/api/v1/treasury/escrows")).data });

  const walletList: Wallet[] = Array.isArray(wallets) ? wallets : [];
  const txList: Transaction[] = Array.isArray(txs) ? txs : [];
  const escrowList: Escrow[] = Array.isArray(escrows) ? escrows : [];
  const total = networkMode === "test" ? 1000 : walletList.reduce((sum, w) => sum + (w.usdc ?? 0), 0);

  const canPay = Boolean(status?.signer_configured);

  const walletForm = useForm<WalletFormValues>({ resolver: zodResolver(walletSchema), defaultValues: { label: "", address: "" } });
  const checkForm = useForm<CheckFormValues>({ resolver: zodResolver(checkSchema), defaultValues: { address: "" } });
  const holdForm = useForm<HoldFormValues>({ resolver: zodResolver(holdSchema), defaultValues: { counterparty: "" } });

  const addWallet = useMutation({
    mutationFn: async (v: WalletFormValues) => api.post("/api/v1/treasury/wallets", v),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["wallets"] });
      walletForm.reset();
      setAddingWallet(false);
    },
  });
  const hold = useMutation({
    mutationFn: async (v: HoldFormValues) => api.post("/api/v1/treasury/escrow", { ...v, amount_sol: 0 }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["escrows"] });
      holdForm.reset({ counterparty: "" });
    },
  });
  const release = useMutation({
    mutationFn: async (id: string) => api.post(`/api/v1/treasury/escrow/${id}/release`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["escrows"] }),
  });

  async function check(v: CheckFormValues) {
    try {
      const { data } = await api.get(`/api/v1/treasury/balance/${v.address}`);
      setChecked(data);
    } catch {
      setChecked({ error: t("system.treasury.checkError", "We couldn't check that address") });
    }
  }

  return (
    <Stagger className="space-y-6">
      <Item>
        <PageHeader title={t("system.treasury.title", "Money")} subtitle={t("system.treasury.subtitle", "Your balance and every payment MAKO makes. Payments always wait for your approval.")} />
      </Item>

      <div className="grid gap-4 md:grid-cols-3">
        <Item className="md:col-span-2">
          <div className="liquid-glass flex h-full flex-col justify-between gap-6 rounded-2xl p-6">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-sm">{t("system.treasury.totalBalance", "Total balance")}</span>
              <CircleDollarSign className="h-4 w-4" />
            </div>
            <div>
              <div className="text-4xl font-semibold tabular-nums tracking-tight sm:text-5xl">
                {loadingWallets ? <Sk className="inline-block h-12 w-48 align-middle" /> : total.toFixed(2)} <span className="text-2xl text-muted-foreground">USDC</span>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => { setNetworkMode("test"); localStorage.setItem("mako_network_mode", "test"); }}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition ${networkMode === "test" ? "bg-foreground text-background" : "border border-border text-muted-foreground hover:text-foreground"}`}
                >
                  {t("system.treasury.testNetwork", "Test network")}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (networkMode !== "real") {
                      const ok = window.confirm(t("system.treasury.realNetworkConfirm", "Switching to the real network will disconnect the test wallet and demo data. Since this is a public demo account, connecting a real wallet is not allowed for security reasons. Continue?"));
                      if (!ok) return;
                    }
                    setNetworkMode("real");
                    localStorage.setItem("mako_network_mode", "real");
                  }}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition ${networkMode === "real" ? "bg-foreground text-background" : "border border-border text-muted-foreground hover:text-foreground"}`}
                >
                  {t("system.treasury.realNetwork", "Real network")}
                </button>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                {networkMode === "test" ? t("system.treasury.testNetworkHint", "Practice money, not real funds.") : t("system.treasury.realNetworkHint", "Real funds on Solana.")}
              </p>
            </div>
          </div>
        </Item>
        <Item>
          <div className="liquid-glass flex h-full flex-col gap-3 rounded-2xl p-6">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Lock className="h-4 w-4" /> {t("system.treasury.payments", "Payments")}
            </div>
            <p className="text-lg font-medium">{canPay ? t("system.treasury.readyToSend", "Ready to send") : t("system.treasury.notConnected", "Not connected yet")}</p>
            <p className="text-sm text-muted-foreground">
              {canPay ? t("system.treasury.readyToSendHint", "MAKO can send USDC when you approve it.") : t("system.treasury.notConnectedHint", "MAKO can't send money until a payment wallet is connected.")}
            </p>
            {!canPay && (
              <Link href="/integrations" className="mt-auto flex items-center gap-1 text-sm font-medium hover:underline">
                {t("system.treasury.connect", "Connect")} <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </Item>
      </div>

      <Item>
        <Panel
          title={t("system.treasury.wallets", "Wallets")}
          action={
            networkMode === "test" ? (
              <Button size="sm" variant="secondary" className="gap-1.5" onClick={() => setAddingWallet((v) => !v)}>
                <Plus className="h-3.5 w-3.5" /> {t("system.treasury.addWallet", "Add wallet")}
              </Button>
            ) : null
          }
        >
          <AnimatePresence initial={false}>
            {addingWallet && networkMode === "test" && (
              <motion.form
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                onSubmit={walletForm.handleSubmit((v) => addWallet.mutate(v))}
                className="mb-4 grid gap-3 overflow-hidden sm:grid-cols-[1fr_2fr_auto] sm:items-end"
                noValidate
              >
                <div className="space-y-1.5">
                  <Label>{t("system.treasury.name", "Name")}</Label>
                  <Input placeholder={t("system.treasury.namePlaceholder", "Main wallet")} className="h-10" {...walletForm.register("label")} />
                  {walletForm.formState.errors.label && <p className="text-xs text-destructive">{walletForm.formState.errors.label.message}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label>{t("system.treasury.solanaAddress", "Solana address")}</Label>
                  <Input placeholder={t("system.treasury.addressPlaceholder", "Paste the wallet address")} className="h-10 font-mono text-xs" {...walletForm.register("address")} />
                  {walletForm.formState.errors.address && <p className="text-xs text-destructive">{walletForm.formState.errors.address.message}</p>}
                </div>
                <Button type="submit" className="h-10" disabled={addWallet.isPending}>{t("system.treasury.save", "Save")}</Button>
              </motion.form>
            )}
          </AnimatePresence>
          {networkMode === "test" ? (
            <div className="divide-y divide-border">
              <div className="flex items-center justify-between gap-4 py-3">
                <div>
                  <p className="font-medium">{t("system.treasury.testWallet", "Test wallet")}</p>
                  <p className="font-mono text-xs text-muted-foreground">{t("system.treasury.demoBalance", "Demo · 1000 USDC (practice)")}</p>
                </div>
                <p className="tabular-nums">1000.00 <span className="text-sm text-muted-foreground">USDC</span></p>
              </div>
            </div>
          ) : loadingWallets ? (
            <div className="space-y-3">
              <Sk className="h-12 w-full" />
              <Sk className="h-12 w-full" />
            </div>
          ) : networkMode === "real" ? (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200">
              {t("system.treasury.realNetworkNotice", "This is a public demo account. For security reasons, a real wallet cannot be connected. Create your own account to use real funds.")}
            </div>
          ) : walletList.length === 0 ? (
            <EmptyState icon={WalletIcon} title={t("system.treasury.noWallets", "No wallets yet")} text={t("system.treasury.noWalletsHint", "Add the wallet MAKO should watch to see its balance here.")} />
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
            <Input placeholder={t("system.treasury.checkBalancePlaceholder", "Check the balance of any address")} className="h-9 min-w-56 flex-1 font-mono text-xs" {...checkForm.register("address")} />
            <Button type="submit" size="sm" variant="secondary">{t("system.treasury.check", "Check")}</Button>
            {checkForm.formState.errors.address && <p className="w-full text-xs text-destructive">{checkForm.formState.errors.address.message}</p>}
            {checked && <p className="w-full text-sm text-muted-foreground">{checked.error ? <span className="text-destructive">{checked.error}</span> : `${checked.usdc ?? 0} USDC`}</p>}
          </form>
        </Panel>
      </Item>

      <Item>
        <Panel title={t("system.treasury.heldPayments", "Held payments")} hint={t("system.treasury.heldPaymentsHint", "Money set aside for a supplier. It's only released when you say so.")}>
          <form onSubmit={holdForm.handleSubmit((v) => hold.mutate(v))} className="grid gap-3 sm:grid-cols-[1fr_2fr_auto] sm:items-end" noValidate>
            <div className="space-y-1.5">
              <Label>{t("system.treasury.amountUsd", "Amount (USD)")}</Label>
              <Input type="number" step="0.01" placeholder="500" className="h-10" {...holdForm.register("amount_usd", { valueAsNumber: true })} />
              {holdForm.formState.errors.amount_usd && <p className="text-xs text-destructive">{holdForm.formState.errors.amount_usd.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>{t("system.treasury.recipient", "Who is it for?")}</Label>
              <Input placeholder={t("system.treasury.supplierPlaceholder", "Supplier name")} className="h-10" {...holdForm.register("counterparty")} />
              {holdForm.formState.errors.counterparty && <p className="text-xs text-destructive">{holdForm.formState.errors.counterparty.message}</p>}
            </div>
            <Button type="submit" className="h-10" disabled={hold.isPending}>{t("system.treasury.holdFunds", "Hold funds")}</Button>
          </form>
          {escrowList.length > 0 && (
            <div className="mt-4 divide-y divide-border border-t border-border">
              {escrowList.map((e) => (
                <div key={e.id} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <p className="font-medium tabular-nums">${e.amount_usd}</p>
                    {e.counterparty && <p className="text-xs text-muted-foreground">{t("system.treasury.forCounterparty", "for")} {e.counterparty}</p>}
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusPill status={e.status} />
                    {e.status === "funded" && (
                      <Button size="sm" variant="secondary" onClick={() => release.mutate(e.id)} disabled={release.isPending}>
                        {t("system.treasury.release", "Release")}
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
        <Panel title={t("system.treasury.paymentHistory", "Payment history")}>
          {txList.length === 0 ? (
            <p className="py-2 text-sm text-muted-foreground">{t("system.treasury.noPayments", "No payments yet.")}</p>
          ) : (
            <div className="divide-y divide-border">
              {txList.map((txItem) => (
                <div key={txItem.id} className="flex items-center justify-between gap-4 py-3">
                  <div>
                    <p className="font-medium capitalize">{txItem.kind}</p>
                    <p className="text-xs text-muted-foreground">{txItem.currency}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="tabular-nums">${txItem.amount_usd}</span>
                    <StatusPill status={txItem.status} />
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
