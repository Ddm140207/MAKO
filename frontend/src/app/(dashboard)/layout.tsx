"use client";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Sidebar from "@/components/sidebar";
import EventStream from "@/components/event-stream";
import NotificationBell from "@/components/notification-bell";
import SectionTabs from "@/components/section-tabs";
import { Sk, SkeletonRows } from "@/components/ui-kit";

/** Whole-app placeholder shown while we check the session. */
function ShellSkeleton() {
  return (
    <div className="flex min-h-screen bg-background" role="status" aria-label="Cargando">
      <div className="hidden w-60 shrink-0 flex-col gap-3 border-r border-border bg-sidebar p-4 md:flex">
        <Sk className="mb-6 h-9 w-28" />
        {[0, 1, 2, 3, 4].map((i) => (
          <Sk key={i} className="h-12 w-full" />
        ))}
        <Sk className="mt-auto h-14 w-full" />
      </div>
      <div className="flex-1 space-y-6 p-6 md:p-8">
        <Sk className="ml-auto h-9 w-9 rounded-lg" />
        <Sk className="h-5 w-72" />
        <div className="space-y-2">
          <Sk className="h-9 w-56" />
          <Sk className="h-4 w-80 max-w-full" />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Sk key={i} className="h-28" />
          ))}
        </div>
        <SkeletonRows n={4} />
      </div>
    </div>
  );
}

// undefined = still on the server / not checked yet, null = signed out, string = signed in
const subscribe = () => () => {};
const readToken = () => localStorage.getItem("mako_token");
const serverToken = (): string | null | undefined => undefined;

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const toggle = useCallback(() => setCollapsed((v) => !v), []);
  const token = useSyncExternalStore<string | null | undefined>(subscribe, readToken, serverToken);

  useEffect(() => {
    if (token === null) router.replace("/");
  }, [token, router]);

  if (!token) return <ShellSkeleton />;

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar collapsed={collapsed} onToggleCollapsed={toggle} />
      <main className="relative min-w-0 flex-1 overflow-y-auto p-6 md:p-8" suppressHydrationWarning>
        <div className="sticky top-0 z-30 -mx-6 -mt-6 mb-6 flex h-14 items-center justify-end border-b border-transparent bg-background/80 px-6 backdrop-blur md:-mx-8 md:-mt-8 md:px-8">
          <NotificationBell />
        </div>
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
          <SectionTabs />
          {children}
        </motion.div>
      </main>
      <EventStream />
    </div>
  );
}
