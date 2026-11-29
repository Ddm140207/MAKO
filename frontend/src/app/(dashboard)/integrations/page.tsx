"use client";
import { useQuery } from "@tanstack/react-query";
import { CircleCheck, CircleDashed, Mail, Mic, Search, Wallet } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { api } from "@/lib/api";
import { Item, PageHeader, SkeletonCards, Stagger } from "@/components/ui-kit";
import { useLang } from "@/components/providers/language-provider";

export default function IntegrationsPage() {
  const { t } = useLang();
  const { data } = useQuery({ queryKey: ["integrations"], queryFn: async () => (await api.get("/api/v1/integrations/status")).data });
  const entries = data ? Object.entries(data as Record<string, { configured?: boolean; signer_configured?: boolean }>) : [];

  const INFO: Record<string, { name: string; what: string; icon: LucideIcon; key: string }> = {
    firecrawl: { name: t("system.integrations.firecrawlName", "Supplier search"), what: t("system.integrations.firecrawlWhat", "Lets MAKO research suppliers and prices on the web."), icon: Search, key: "FIRECRAWL_API_KEY" },
    elevenlabs: { name: t("system.integrations.elevenlabsName", "Voice calls"), what: t("system.integrations.elevenlabsWhat", "Lets MAKO call suppliers and negotiate over the phone."), icon: Mic, key: "ELEVENLABS_API_KEY" },
    solana: { name: t("system.integrations.solanaName", "USDC payments"), what: t("system.integrations.solanaWhat", "Lets MAKO send payments on the Solana network, only with your approval."), icon: Wallet, key: "SOLANA_PRIVATE_KEY" },
    email: { name: t("system.integrations.emailName", "Email"), what: t("system.integrations.emailWhat", "Sends invitations and notices by email."), icon: Mail, key: "RESEND_API_KEY" },
  };

  return (
    <Stagger className="space-y-6">
      <Item>
        <PageHeader title={t("system.integrations.title", "Connections")} subtitle={t("system.integrations.subtitle", "The services MAKO uses to search, call and pay.")} />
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
                    {on ? t("system.integrations.connected", "Connected") : t("system.integrations.notConfigured", "Not configured")}
                  </span>
                </div>
                <div>
                  <p className="font-medium">{info.name}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{info.what}</p>
                </div>
                {!on && (
                  <p className="mt-auto rounded-xl bg-foreground/5 p-3 text-xs text-muted-foreground">
                    {t("system.integrations.hintBefore", "To enable it, add")} <code className="rounded bg-foreground/10 px-1 py-0.5">{info.key}</code>{" "}
                    {t("system.integrations.hintBetween", "to the server's")} <code className="rounded bg-foreground/10 px-1 py-0.5">.env</code>{" "}
                    {t("system.integrations.hintAfter", "file and restart it.")}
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
