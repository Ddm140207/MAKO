"use client";
import { useState } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, CheckCheck } from "lucide-react";
import { api } from "@/lib/api";
import { useLang } from "@/components/providers/language-provider";
import { cn } from "@/lib/utils";

type NotificationRow = { id: string; kind: string; title: string; body: string; read: boolean; created_at: string };

const urgentKinds = new Set(["approval", "financial", "error", "failed"]);

export default function NotificationBell() {
  const qc = useQueryClient();
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const { data } = useQuery({
    queryKey: ["notifications"],
    queryFn: async () => (await api.get("/api/v1/notifications")).data,
    refetchInterval: 30000,
  });
  const items = (Array.isArray(data) ? data : []) as NotificationRow[];
  const unread = items.filter((n) => !n.read);
  const urgent = unread.some((n) => urgentKinds.has(n.kind));

  const markRead = useMutation({
    mutationFn: async (id: string) => api.post(`/api/v1/notifications/${id}/read`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notifications"] }),
  });

  async function markAll() {
    await Promise.all(unread.map((n) => api.post(`/api/v1/notifications/${n.id}/read`)));
    qc.invalidateQueries({ queryKey: ["notifications"] });
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="relative rounded-lg border border-border bg-card p-2 text-muted-foreground transition hover:bg-accent hover:text-foreground"
        aria-label={t("shell.notifications.title", "Notifications")}
      >
        <Bell size={17} />
        {unread.length > 0 && (
          <span className={cn("absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-medium text-white", urgent ? "bg-red-500" : "bg-foreground text-background")}>
            {unread.length > 9 ? "9+" : unread.length}
          </span>
        )}
        {urgent && <span className="absolute -right-1 -top-1 h-4 w-4 animate-ping rounded-full bg-red-500/40" />}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className="absolute right-0 top-12 z-50 w-[min(340px,calc(100vw-2rem))] overflow-hidden rounded-xl border border-border bg-card shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <div className="text-sm font-medium">{t("shell.notifications.title", "Notifications")}</div>
              {unread.length > 0 && (
                <button type="button" onClick={markAll} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
                  <CheckCheck size={13} /> {t("shell.notifications.markAllRead", "Mark all as read")}
                </button>
              )}
            </div>
            <div className="max-h-[380px] overflow-y-auto">
              {items.length === 0 && <div className="px-4 py-10 text-center text-sm text-muted-foreground">{t("shell.notifications.allCaughtUp", "You're all caught up.")}</div>}
              {items.slice(0, 12).map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => { if (!n.read) markRead.mutate(n.id); }}
                  className={cn("block w-full border-b border-border px-4 py-3 text-left transition hover:bg-accent/50", !n.read && "bg-accent/20")}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-sm font-medium">{n.title}</div>
                    {!n.read && <span className={cn("mt-1 h-1.5 w-1.5 shrink-0 rounded-full", urgentKinds.has(n.kind) ? "bg-red-500" : "bg-foreground")} />}
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{n.body}</p>
                  <div className="mt-1 text-[10px] text-muted-foreground">{n.created_at.slice(0, 16).replace("T", " ")}</div>
                </button>
              ))}
            </div>
            <Link href="/notifications" onClick={() => setOpen(false)} className="block border-t border-border px-4 py-2.5 text-center text-xs text-muted-foreground hover:text-foreground">
              {t("shell.notifications.openCenter", "Open notification center")}
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
