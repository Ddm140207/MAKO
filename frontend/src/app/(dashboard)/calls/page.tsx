"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Phone, PhoneCall } from "lucide-react";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EmptyState, Item, PageHeader, Panel, SkeletonRows, Stagger, StatusPill } from "@/components/ui-kit";
import { useLang } from "@/components/providers/language-provider";

type FormValues = { to_number: string; agent_name: string };
type Call = { id: string; to_number: string; caller_number?: string | null; recipient_number?: string | null; direction?: string; agent_name: string; status: string; duration_seconds?: number | null; call_summary?: string | null; transcript?: string | null; extracted_data?: Record<string, unknown> };

export default function CallsPage() {
  const { t } = useLang();
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ["calls"], queryFn: async () => (await api.get("/api/v1/calls")).data, refetchInterval: 8000 });
  const calls: Call[] = Array.isArray(data) ? data : [];
  const schema = z.object({
    to_number: z.string().min(3, t("system.calls.phoneRequired", "Enter a phone number")),
    agent_name: z.string().min(1),
  });
  const form = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { to_number: "", agent_name: "MAKO" } });

  const create = useMutation({
    mutationFn: async (v: FormValues) => api.post("/api/v1/calls", v),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["calls"] });
      form.reset({ to_number: "", agent_name: "MAKO" });
    },
  });

  return (
    <Stagger className="space-y-6">
      <Item>
        <PageHeader title={t("system.calls.title", "Calls")} subtitle={t("system.calls.subtitle", "MAKO can call a supplier for you and bring you what was said.")} />
      </Item>

      <Item>
        <Panel title={t("system.calls.makeCall", "Make a call")} hint={t("system.calls.hint", "Include the country code, for example +506 8888 8888.")}>
          <form onSubmit={form.handleSubmit((v) => create.mutate(v))} className="flex flex-wrap items-end gap-3" noValidate>
            <div className="min-w-56 flex-1 space-y-1.5">
              <Label>{t("system.calls.phoneNumber", "Phone number")}</Label>
              <Input placeholder="+506 8888 8888" className="h-10" {...form.register("to_number")} />
              {form.formState.errors.to_number && <p className="text-xs text-destructive">{form.formState.errors.to_number.message}</p>}
            </div>
            <Button type="submit" className="h-10 gap-2" disabled={create.isPending}>
              <PhoneCall className="h-4 w-4" /> {create.isPending ? t("system.calls.calling", "Calling…") : t("system.calls.call", "Call")}
            </Button>
          </form>
          {create.isError && <p className="mt-3 text-sm text-destructive">{t("system.calls.error", "We couldn't start the call. Make sure voice calls are connected in Settings.")}</p>}
        </Panel>
      </Item>

      {isLoading ? (
        <SkeletonRows n={3} />
      ) : calls.length === 0 ? (
        <Item>
          <EmptyState icon={Phone} title={t("system.calls.empty", "No calls yet")} text={t("system.calls.emptyHint", "Calls made by MAKO will appear here, along with the conversation.")} />
        </Item>
      ) : (
        <div className="space-y-3">
          {calls.map((c) => (
            <Item key={c.id}>
              <div className="liquid-glass rounded-2xl p-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-foreground/10">
                      <Phone className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="font-medium">{c.direction === "inbound" ? c.caller_number || c.to_number : c.recipient_number || c.to_number}</p>
                      <p className="text-xs text-muted-foreground">{c.direction === "inbound" ? t("system.calls.inbound", "Inbound") : t("system.calls.outbound", "Outbound")} · {t("system.calls.by", "by")} {c.agent_name}{c.duration_seconds ? ` · ${c.duration_seconds}s` : ""}</p>
                    </div>
                  </div>
                  <StatusPill status={c.status} />
                </div>
                {c.call_summary && <p className="mt-3 text-sm">{c.call_summary}</p>}
                {c.transcript && <p className="mt-3 rounded-xl bg-foreground/5 p-3 text-sm text-muted-foreground whitespace-pre-wrap">{c.transcript}</p>}
              </div>
            </Item>
          ))}
        </div>
      )}
    </Stagger>
  );
}
