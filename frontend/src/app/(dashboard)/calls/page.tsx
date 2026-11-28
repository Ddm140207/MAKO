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
import { EmptyState, Item, PageHeader, Panel, Stagger, StatusPill } from "@/components/ui-kit";

const schema = z.object({
  to_number: z.string().min(3, "Enter a phone number"),
  agent_name: z.string().min(1),
});
type FormValues = z.infer<typeof schema>;
type Call = { id: string; to_number: string; agent_name: string; status: string; transcript?: string | null };

export default function CallsPage() {
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ["calls"], queryFn: async () => (await api.get("/api/v1/calls")).data, refetchInterval: 8000 });
  const calls: Call[] = Array.isArray(data) ? data : [];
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
        <PageHeader title="Calls" subtitle="MAKO can phone a supplier for you and bring back what was said." />
      </Item>

      <Item>
        <Panel title="Make a call" hint="Include the country code, like +506 8888 8888.">
          <form onSubmit={form.handleSubmit((v) => create.mutate(v))} className="flex flex-wrap items-end gap-3" noValidate>
            <div className="min-w-56 flex-1 space-y-1.5">
              <Label>Phone number</Label>
              <Input placeholder="+506 8888 8888" className="h-10" {...form.register("to_number")} />
              {form.formState.errors.to_number && <p className="text-xs text-destructive">{form.formState.errors.to_number.message}</p>}
            </div>
            <Button type="submit" className="h-10 gap-2" disabled={create.isPending}>
              <PhoneCall className="h-4 w-4" /> {create.isPending ? "Calling…" : "Call"}
            </Button>
          </form>
          {create.isError && <p className="mt-3 text-sm text-destructive">Could not start the call. Check that voice calls are connected in Settings.</p>}
        </Panel>
      </Item>

      {calls.length === 0 ? (
        <Item>
          <EmptyState icon={Phone} title="No calls yet" text="Calls MAKO makes will appear here, with the conversation." />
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
                      <p className="font-medium">{c.to_number}</p>
                      <p className="text-xs text-muted-foreground">by {c.agent_name}</p>
                    </div>
                  </div>
                  <StatusPill status={c.status} />
                </div>
                {c.transcript && <p className="mt-4 rounded-xl bg-foreground/5 p-3 text-sm text-muted-foreground">{c.transcript}</p>}
              </div>
            </Item>
          ))}
        </div>
      )}
    </Stagger>
  );
}
