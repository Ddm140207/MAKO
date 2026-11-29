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
import { CountUp, EmptyState, Item, PageHeader, Panel, Sk, Stagger, StatusPill, shortAddress } from "@/components/ui-kit";
import type { Wallet, Transaction } from "@/types";

const walletSchema = z.object({ label: z.string().min(1, "Ponle un nombre"), address: z.string().min(32, "Esa no parece una dirección de Solana") });
const checkSchema = z.object({ address: z.string().min(32, "Esa no parece una dirección de Solana") });
const holdSchema = z.object({ amount_usd: z.number({ message: "Escribe un monto" }).min(0.01, "Escribe un monto"), counterparty: z.string().min(1, "¿Para quién es?") });

type Escrow = { id: string; amount_usd: number; status: string; counterparty?: string };

export default function TreasuryPage() {
  const qc = useQueryClient();
  const [addingWallet, setAddingWallet] = useState(false);
  const [checked, setChecked] = useState<{ usdc?: number; error?: string } | null>(null);
  const [networkMode, setNetworkMode] = useState<"test" | "real">(() => {
    if (typeof window === "undefined") return "test";
    return (localStorage.getItem("mako_network_mode") as "test" | "real") || "test";
  });

  const { data: status } = useQuery({ queryKey: ["sol-status"], queryFn: async () => (await api.get("/api/v1/treasury/status")).data });
  const { data: wallets, isLoading: loadingWallets } = useQuery({ queryKey: ["wallets"], queryFn: async () => (await api.get("/api/v1/treasury/wallets")).data });
  const { data: txs } = useQuery({ queryKey: ["txs"], queryFn: async () => (await api.get("/api/v1/treasury/transactions")).data });
  const { data: escrows } = useQuery({ queryKey: ["escrows"], queryFn: async () => (await api.get("/api/v1/treasury/escrows")).data });

  const walletList: Wallet[] = Array.isArray(wallets) ? wallets : [];
  const txList: Transaction[] = Array.isArray(txs) ? txs : [];
  const escrowList: Escrow[] = Array.isArray(escrows) ? escrows : [];
  const total = networkMode === "test" ? 1000 : walletList.reduce((sum, w) => sum + (w.usdc ?? 0), 0);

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
      setChecked({ error: "No pudimos revisar esa dirección" });
    }
  }

  return (
    <Stagger className="space-y-6">
      <Item>
        <PageHeader title="Dinero" subtitle="Tu saldo y cada pago que hace MAKO. Los pagos siempre esperan tu aprobación." />
      </Item>

      <div className="grid gap-4 md:grid-cols-3">
        <Item className="md:col-span-2">
          <div className="liquid-glass flex h-full flex-col justify-between gap-6 rounded-2xl p-6">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-sm">Saldo total</span>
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
                  Red de prueba
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (networkMode !== "real") {
                      const ok = window.confirm("Cambiar a Red real desconectará la billetera de prueba y los datos de demo. Como esta es una cuenta demo pública, no se permite conectar una wallet real por seguridad. ¿Continuar?");
                      if (!ok) return;
                    }
                    setNetworkMode("real");
                    localStorage.setItem("mako_network_mode", "real");
                  }}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition ${networkMode === "real" ? "bg-foreground text-background" : "border border-border text-muted-foreground hover:text-foreground"}`}
                >
                  Red real
                </button>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                {networkMode === "test" ? "Dinero de práctica, no fondos reales." : "Fondos reales de Solana."}
              </p>
            </div>
          </div>
        </Item>
        <Item>
          <div className="liquid-glass flex h-full flex-col gap-3 rounded-2xl p-6">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Lock className="h-4 w-4" /> Pagos
            </div>
            <p className="text-lg font-medium">{canPay ? "Listo para enviar" : "Aún no está conectado"}</p>
            <p className="text-sm text-muted-foreground">
              {canPay ? "MAKO puede enviar USDC cuando tú lo apruebes." : "MAKO no puede enviar dinero hasta que se conecte una billetera de pagos."}
            </p>
            {!canPay && (
              <Link href="/integrations" className="mt-auto flex items-center gap-1 text-sm font-medium hover:underline">
                Conectar <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </Item>
      </div>

      <Item>
        <Panel
          title="Billeteras"
          action={
            networkMode === "test" ? (
              <Button size="sm" variant="secondary" className="gap-1.5" onClick={() => setAddingWallet((v) => !v)}>
                <Plus className="h-3.5 w-3.5" /> Agregar billetera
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
                  <Label>Nombre</Label>
                  <Input placeholder="Billetera principal" className="h-10" {...walletForm.register("label")} />
                  {walletForm.formState.errors.label && <p className="text-xs text-destructive">{walletForm.formState.errors.label.message}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label>Dirección de Solana</Label>
                  <Input placeholder="Pega la dirección de la billetera" className="h-10 font-mono text-xs" {...walletForm.register("address")} />
                  {walletForm.formState.errors.address && <p className="text-xs text-destructive">{walletForm.formState.errors.address.message}</p>}
                </div>
                <Button type="submit" className="h-10" disabled={addWallet.isPending}>Guardar</Button>
              </motion.form>
            )}
          </AnimatePresence>
          {networkMode === "test" ? (
            <div className="divide-y divide-border">
              <div className="flex items-center justify-between gap-4 py-3">
                <div>
                  <p className="font-medium">Billetera de prueba</p>
                  <p className="font-mono text-xs text-muted-foreground">Demo · 1000 USDC (práctica)</p>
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
              Esta es una cuenta demo pública. Por seguridad, no se permite conectar una wallet real. Crea una cuenta propia para usar fondos reales.
            </div>
          ) : walletList.length === 0 ? (
            <EmptyState icon={WalletIcon} title="Aún no hay billeteras" text="Agrega la billetera que MAKO debe vigilar para ver su saldo aquí." />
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
            <Input placeholder="Consulta el saldo de cualquier dirección" className="h-9 min-w-56 flex-1 font-mono text-xs" {...checkForm.register("address")} />
            <Button type="submit" size="sm" variant="secondary">Consultar</Button>
            {checkForm.formState.errors.address && <p className="w-full text-xs text-destructive">{checkForm.formState.errors.address.message}</p>}
            {checked && <p className="w-full text-sm text-muted-foreground">{checked.error ? <span className="text-destructive">{checked.error}</span> : `${checked.usdc ?? 0} USDC`}</p>}
          </form>
        </Panel>
      </Item>

      <Item>
        <Panel title="Pagos retenidos" hint="Dinero apartado para un proveedor. Solo se libera cuando tú lo indiques.">
          <form onSubmit={holdForm.handleSubmit((v) => hold.mutate(v))} className="grid gap-3 sm:grid-cols-[1fr_2fr_auto] sm:items-end" noValidate>
            <div className="space-y-1.5">
              <Label>Monto (USD)</Label>
              <Input type="number" step="0.01" placeholder="500" className="h-10" {...holdForm.register("amount_usd", { valueAsNumber: true })} />
              {holdForm.formState.errors.amount_usd && <p className="text-xs text-destructive">{holdForm.formState.errors.amount_usd.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>¿Para quién es?</Label>
              <Input placeholder="Nombre del proveedor" className="h-10" {...holdForm.register("counterparty")} />
              {holdForm.formState.errors.counterparty && <p className="text-xs text-destructive">{holdForm.formState.errors.counterparty.message}</p>}
            </div>
            <Button type="submit" className="h-10" disabled={hold.isPending}>Retener fondos</Button>
          </form>
          {escrowList.length > 0 && (
            <div className="mt-4 divide-y divide-border border-t border-border">
              {escrowList.map((e) => (
                <div key={e.id} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <p className="font-medium tabular-nums">${e.amount_usd}</p>
                    {e.counterparty && <p className="text-xs text-muted-foreground">para {e.counterparty}</p>}
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusPill status={e.status} />
                    {e.status === "funded" && (
                      <Button size="sm" variant="secondary" onClick={() => release.mutate(e.id)} disabled={release.isPending}>
                        Liberar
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
        <Panel title="Historial de pagos">
          {txList.length === 0 ? (
            <p className="py-2 text-sm text-muted-foreground">Aún no hay pagos.</p>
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
