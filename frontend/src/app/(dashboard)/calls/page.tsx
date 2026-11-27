"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const callSchema = z.object({
  to_number: z.string().min(3),
  agent_name: z.string().min(1),
});

export default function CallsPage() {
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ["calls"], queryFn: async () => (await api.get("/api/v1/calls")).data });
  const calls = Array.isArray(data) ? data : [];
  const form = useForm<z.infer<typeof callSchema>>({ resolver: zodResolver(callSchema), defaultValues: { to_number: "", agent_name: "MAKO" } });

  const create = useMutation({
    mutationFn: async (values: z.infer<typeof callSchema>) => api.post("/api/v1/calls", values),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["calls"] }); form.reset({ to_number: "", agent_name: "MAKO" }); },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold leading-tight tracking-tight">Communication</h1>
        <p className="text-muted-foreground">Outbound voice calls, transcripts and structured results.</p>
      </div>
      <Card className="bg-card border-border">
        <CardHeader><CardTitle>Initiate Call</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit((values) => create.mutate(values))} className="flex gap-3 items-end flex-wrap">
            <div className="flex-1"><Label>To number</Label><Input {...form.register("to_number")} className="bg-muted border-border" /></div>
            <div className="flex-1"><Label>Agent</Label><Input {...form.register("agent_name")} className="bg-muted border-border" /></div>
            <Button type="submit" disabled={create.isPending}>Call</Button>
          </form>
        </CardContent>
      </Card>
      <div className="space-y-2">
        {calls.map((c: { id: string; to_number: string; agent_name: string; status: string; transcript?: string | null }) => (
          <Card key={c.id} className="bg-card border-border">
            <CardContent className="py-4">
              <div className="font-medium">{c.to_number} ({c.agent_name})</div>
              <div className="text-xs text-muted-foreground">{c.status}</div>
              {c.transcript && <div className="text-sm text-muted-foreground mt-2">{c.transcript}</div>}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
