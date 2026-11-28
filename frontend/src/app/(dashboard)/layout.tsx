"use client";
import { useState } from "react";
import Sidebar from "@/components/sidebar";
import EventStream from "@/components/event-stream";
import NotificationBell from "@/components/notification-bell";
import SectionTabs from "@/components/section-tabs";
import { motion } from "framer-motion";
import { PanelLeftOpen } from "lucide-react";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [hidden, setHidden] = useState(false);

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar collapsed={collapsed} hidden={hidden} onToggleCollapsed={() => setCollapsed((v) => !v)} onHide={() => setHidden(true)} />
      <main className="relative flex-1 overflow-y-auto p-6 md:p-8" suppressHydrationWarning>
        {hidden && (
          <button
            type="button"
            onClick={() => setHidden(false)}
            className="fixed left-4 top-4 z-50 rounded-md border border-border bg-card p-2 text-foreground shadow-sm hover:bg-accent"
            aria-label="Mostrar menú"
          >
            <PanelLeftOpen size={16} />
          </button>
        )}
        <div className="sticky top-0 z-30 -mx-6 -mt-6 mb-6 flex h-14 items-center justify-end border-b border-transparent bg-background/80 px-6 backdrop-blur md:-mx-8 md:-mt-8 md:px-8">
          <NotificationBell />
        </div>
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }} className={hidden ? "pt-10" : ""}>
          <SectionTabs />
          {children}
        </motion.div>
      </main>
      <EventStream />
    </div>
  );
}
