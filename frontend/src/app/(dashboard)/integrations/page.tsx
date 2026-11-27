"use client";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function IntegrationsPage() {
  const { data } = useQuery({ queryKey: ["integrations"], queryFn: async () => (await api.get("/api/v1/integrations/status")).data });
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold leading-tight tracking-tight">Integrations</h1>
        <p className="text-muted-foreground">Connection status for Firecrawl, ElevenLabs and Solana.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {data && Object.entries(data as Record<string, { configured?: boolean }>).map(([k, v]) => (
          <Card key={k} className="bg-card border-border">
            <CardHeader><CardTitle className="capitalize">{k}</CardTitle></CardHeader>
            <CardContent>
              <Badge variant={v?.configured ? "default" : "secondary"}>{v?.configured ? "Configured" : "Not configured"}</Badge>
              <pre className="mt-3 text-xs text-muted-foreground overflow-auto">{JSON.stringify(v, null, 2)}</pre>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
