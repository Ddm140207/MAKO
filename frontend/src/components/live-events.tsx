"use client";
import { useEffect, useState } from "react";
import { API_BASE } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLang } from "@/components/providers/language-provider";

type LiveEvent = { id: string; type: string; timestamp: string; data?: Record<string, unknown> };

export default function LiveEvents() {
  const { t } = useLang();
  const [events, setEvents] = useState<LiveEvent[]>([]);
  useEffect(() => {
    const token = localStorage.getItem("mako_token");
    if (!token) return;
    const es = new EventSource(`${API_BASE}/api/v1/events/stream?token=${token}`);
    es.onmessage = (msg) => {
      try {
        const ev = JSON.parse(msg.data) as LiveEvent;
        if (ev.type === "heartbeat" || ev.type === "connected") return;
        setEvents((prev) => [ev, ...prev].slice(0, 10));
      } catch {
        // ignore malformed events
      }
    };
    return () => es.close();
  }, []);

  return (
    <Card className="bg-card border-border">
      <CardHeader><CardTitle>{t("shell.liveEvents.title", "Live events")}</CardTitle></CardHeader>
      <CardContent className="space-y-2">
        {events.length === 0 && <p className="text-sm text-muted-foreground">{t("shell.liveEvents.empty", "No live events yet.")}</p>}
        {events.map((e) => (
          <div key={e.id} className="text-xs border-b border-border pb-1">
            <span className="text-muted-foreground">{e.type}</span>
            <span className="text-muted-foreground ml-2">{e.timestamp}</span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
