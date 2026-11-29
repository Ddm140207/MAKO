"use client";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Sidebar, { LOGO, MobileMenu } from "@/components/sidebar";
import { Menu } from "lucide-react";
import EventStream from "@/components/event-stream";
import NotificationBell from "@/components/notification-bell";
import SectionTabs from "@/components/section-tabs";
import { Sk, SkeletonRows } from "@/components/ui-kit";
import { useLang } from "@/components/providers/language-provider";

/** Whole-app placeholder shown while we check the session. */
function ShellSkeleton() {
  const { t } = useLang();
  return (
    <div className="flex min-h-screen bg-background" role="status" aria-label={t("shell.common.loading", "Loading")}>
      <div className="hidden w-60 shrink-0 flex-col gap-3 border-r border-border bg-sidebar p-4 md:flex">
        <Sk className="mb-6 h-9 w-28" />
        {[0, 1, 2, 3, 4].map((i) => (
          <Sk key={i} className="h-12 w-full" />
        ))}
        <Sk className="mt-auto h-14 w-full" />
      </div>
      <div className="min-w-0 flex-1 space-y-6 p-4 sm:p-6 md:p-8">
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
  const { t } = useLang();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeMobile = useCallback(() => setMobileOpen(false), []);
  const toggle = useCallback(() => setCollapsed((v) => !v), []);
  const token = useSyncExternalStore<string | null | undefined>(subscribe, readToken, serverToken);

  useEffect(() => {
    if (token === null) router.replace("/");
  }, [token, router]);

  if (!token) return <ShellSkeleton />;

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar collapsed={collapsed} onToggleCollapsed={toggle} />
      <MobileMenu open={mobileOpen} onClose={closeMobile} />
      <main className="relative min-w-0 flex-1 overflow-x-hidden overflow-y-auto p-4 sm:p-6 md:p-8" suppressHydrationWarning>
        <div className="sticky top-0 z-30 -mx-4 -mt-4 mb-4 flex h-14 items-center justify-between border-b border-transparent bg-background/80 px-4 backdrop-blur sm:-mx-6 sm:-mt-6 sm:mb-6 sm:px-6 md:-mx-8 md:-mt-8 md:justify-end md:px-8">
          <div className="flex items-center gap-3 md:hidden">
            <button type="button" onClick={() => setMobileOpen(true)} aria-label={t("shell.nav.openMenu", "Open menu")} className="rounded-lg border border-border bg-card p-2 text-foreground transition-colors hover:bg-accent">
              <Menu size={18} />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={LOGO} alt="MAKO" className="h-8 w-auto invert dark:invert-0" />
          </div>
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
