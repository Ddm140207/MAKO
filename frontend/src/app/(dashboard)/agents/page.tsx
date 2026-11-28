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
import { useState } from "react";
import type { Agent } from "@/types";

export default function AgentsPage() {
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ["agents"], queryFn: async () => (await api.get("/api/v1/agents")).data });
  const agents = Array.isArray(data) ? data : [];
  const agentSchema = z.object({ name: z.string().min(1), role: z.string().min(1) });
  const form = useForm<z.infer<typeof agentSchema>>({ resolver: zodResolver(agentSchema), defaultValues: { name: "", role: "research" } });
  const memorySchema = z.object({ key: z.string().min(1), value: z.string() });
  const [memoryAgent, setMemoryAgent] = useState("");
  const memoryForm = useForm<z.infer<typeof memorySchema>>({ resolver: zodResolver(memorySchema), defaultValues: { key: "", value: "{}" } });

  const create = useMutation({
    mutationFn: async (values: z.infer<typeof agentSchema>) => api.post("/api/v1/agents", values),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["agents"] }); form.reset(); },
  });

  const { data: memoryData } = useQuery({
    queryKey: ["agent-memory", memoryAgent],
    queryFn: async () => (await api.get(`/api/v1/agents/${encodeURIComponent(memoryAgent)}/memory`)).data,
    enabled: !!memoryAgent,
  });
  const memoryList = Array.isArray(memoryData) ? memoryData : [];

  const upsertMemory = useMutation({
    mutationFn: async (values: z.infer<typeof memorySchema>) => api.post(`/api/v1/agents/${encodeURIComponent(memoryAgent)}/memory`, { key: values.key, value: JSON.parse(values.value) }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["agent-memory", memoryAgent] }); memoryForm.reset(); },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold leading-tight tracking-tight">Equipo de IA</h1>
        <p className="text-muted-foreground">Los agentes que trabajan para ti: qué hace cada uno y a qué tiene acceso.</p>
      </div>
      <Card className="bg-card border-border">
        <CardHeader><CardTitle>Crear agente</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit((values) => create.mutate(values))} className="flex gap-3 items-end">
            <div className="flex-1">
              <Label>Nombre</Label>
              <Input {...form.register("name")} className="bg-muted border-border" />
            </div>
            <div className="flex-1">
              <Label>Rol</Label>
              <Input {...form.register("role")} className="bg-muted border-border" />
            </div>
            <Button type="submit" disabled={create.isPending}>Agregar</Button>
          </form>
        </CardContent>
      </Card>
      <Card className="bg-card border-border">
        <CardHeader><CardTitle>Memoria del agente</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={memoryForm.handleSubmit((values) => upsertMemory.mutate(values))} className="space-y-3">
            <div className="space-y-2"><Label>Nombre del agente</Label><Input value={memoryAgent} onChange={(e) => setMemoryAgent(e.target.value)} className="bg-muted border-border" /></div>
            <div className="space-y-2"><Label>Clave</Label><Input {...memoryForm.register("key")} className="bg-muted border-border" /></div>
            <div className="space-y-2"><Label>Valor (JSON)</Label><Input {...memoryForm.register("value")} className="bg-muted border-border" /></div>
            <Button type="submit" disabled={upsertMemory.isPending}>Guardar memoria</Button>
          </form>
          <div className="space-y-1">
            {memoryList.map((m: { id: string; key: string; value: unknown }) => (
              <div key={m.id} className="text-sm border-b border-border py-1">{m.key}: {JSON.stringify(m.value)}</div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {agents.map((a: Agent) => (
          <Card key={a.id} className="bg-card border-border">
            <CardHeader><CardTitle className="text-base">{a.name}</CardTitle></CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              <div>Rol: {a.role}</div>
              <div>Modelo: {a.model}</div>
              <div>Herramientas: {(a.tools || []).join(", ") || "ninguna"}</div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
