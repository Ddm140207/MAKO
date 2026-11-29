"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { sectionFor, useSections } from "@/lib/sections";
import { cn } from "@/lib/utils";

export function usePendingApprovals() {
  const { data } = useQuery({ queryKey: ["approvals"], queryFn: async () => (await api.get("/api/v1/approvals")).data, refetchInterval: 15000 });
  return Array.isArray(data) ? data.filter((a: { status: string }) => a.status === "pending").length : 0;
}

/** Tabs for the screens inside the current section. Hidden when a section has one screen. */
export default function SectionTabs() {
  const path = usePathname();
  const sections = useSections();
  const sectionKey = sectionFor(path)?.key;
  const section = sections.find((s) => s.key === sectionKey);
  const pending = usePendingApprovals();
  if (!section || section.tabs.length < 2) return null;

  return (
    <nav className="mb-6 flex gap-1 overflow-x-auto overflow-y-hidden border-b border-border" aria-label={section.label}>
      {section.tabs.map((t) => {
        const active = path === t.href || path.startsWith(t.href + "/");
        return (
          <Link
            key={t.href}
            href={t.href}
            className={cn("relative whitespace-nowrap px-3 pb-3 pt-1 text-sm transition-colors", active ? "font-medium text-foreground" : "text-muted-foreground hover:text-foreground")}
          >
            {t.label}
            {t.href === "/approvals" && pending > 0 && (
              <span className="ml-2 rounded-full bg-foreground px-1.5 py-0.5 text-[10px] font-semibold text-background">{pending}</span>
            )}
            {active && <motion.span layoutId="section-tab" className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-foreground" />}
          </Link>
        );
      })}
    </nav>
  );
}
