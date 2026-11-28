"use client";
import { useQuery } from "@tanstack/react-query";
import { CircleCheck, CircleDashed, Mail, Mic, Search, Wallet } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { api } from "@/lib/api";
import { Item, PageHeader, SkeletonCards, Stagger } from "@/components/ui-kit";

const INFO: Record<string, { name: string; what: string; icon: LucideIcon; key: string }> = {
  firecrawl: { name: "Búsqueda de proveedores", what: "Permite a MAKO investigar proveedores y precios en la web.", icon: Search, key: "FIRECRAWL_API_KEY" },
  elevenlabs: { name: "Llamadas de voz", what: "Permite a MAKO llamar a proveedores y negociar por teléfono.", icon: Mic, key: "ELEVENLABS_API_KEY" },
  solana: { name: "Pagos en USDC", what: "Permite a MAKO enviar pagos en la red Solana, solo con tu aprobación.", icon: Wallet, key: "SOLANA_PRIVATE_KEY" },
  email: { name: "Correos", what: "Envía invitaciones y avisos por correo.", icon: Mail, key: "RESEND_API_KEY" },
};

export default function IntegrationsPage() {
  const { data } = useQuery({ queryKey: ["integrations"], queryFn: async () => (await api.get("/api/v1/integrations/status")).data });
  const entries = data ? Object.entries(data as Record<string, { configured?: boolean; signer_configured?: boolean }>) : [];

  return (
    <Stagger className="space-y-6">
      <Item>
        <PageHeader title="Conexiones" subtitle="Los servicios que MAKO usa para buscar, llamar y pagar." />
      </Item>
      {!data && <SkeletonCards n={4} />}
      <div className="grid gap-4 md:grid-cols-2">
        {entries.map(([k, v]) => {
          const info = INFO[k];
          if (!info) return null;
          const Icon = info.icon;
          const on = Boolean(v?.configured ?? v?.signer_configured);
          return (
            <Item key={k}>
              <div className="liquid-glass flex h-full flex-col gap-4 rounded-2xl p-5">
                <div className="flex items-start justify-between gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-foreground/10">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className={on ? "flex items-center gap-1.5 rounded-full bg-foreground px-3 py-1 text-xs font-medium text-background" : "flex items-center gap-1.5 rounded-full border border-border px-3 py-1 text-xs text-muted-foreground"}>
                    {on ? <CircleCheck className="h-3.5 w-3.5" /> : <CircleDashed className="h-3.5 w-3.5" />}
                    {on ? "Conectado" : "Sin configurar"}
                  </span>
                </div>
                <div>
                  <p className="font-medium">{info.name}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{info.what}</p>
                </div>
                {!on && (
                  <p className="mt-auto rounded-xl bg-foreground/5 p-3 text-xs text-muted-foreground">
                    Para activarlo, agrega <code className="rounded bg-foreground/10 px-1 py-0.5">{info.key}</code> en el archivo <code className="rounded bg-foreground/10 px-1 py-0.5">.env</code> del servidor y reinícialo.
                  </p>
                )}
              </div>
            </Item>
          );
        })}
      </div>
    </Stagger>
  );
}
