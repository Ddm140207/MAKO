"use client";
import { useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { motion } from "framer-motion";
import { ChevronLeft, Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import { SECTIONS, sectionFor } from "@/lib/sections";
import { usePendingApprovals } from "@/components/section-tabs";
import UserCard from "@/components/user-card";

// next.config.ts uses basePath "/app"; a plain <img> does not add it automatically
const LOGO = "/app/assets/mako-logo.png";

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapsed: () => void;
}

export default function Sidebar({ collapsed, onToggleCollapsed }: SidebarProps) {
  const path = usePathname();
  const { theme, setTheme } = useTheme();
  // the theme is only known in the browser; render the icon after mount to avoid a hydration mismatch
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);
  const current = sectionFor(path);
  const pending = usePendingApprovals();

  // Ctrl/Cmd + B toggles the menu
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        onToggleCollapsed();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onToggleCollapsed]);

  return (
    <div className={cn("sticky top-0 z-40 h-screen shrink-0 transition-[width] duration-300 ease-out", collapsed ? "w-[76px]" : "w-60")}>
      {/* Handle on the edge of the menu: always visible, easy to hit */}
      <button
        type="button"
        onClick={onToggleCollapsed}
        title={collapsed ? "Expandir menú (Ctrl+B)" : "Contraer menú (Ctrl+B)"}
        aria-label={collapsed ? "Expandir menú" : "Contraer menú"}
        aria-expanded={!collapsed}
        className="group absolute -right-4 top-8 z-50 flex h-8 w-8 items-center justify-center rounded-full border-2 border-border bg-background text-foreground shadow-lg shadow-foreground/10 transition-all duration-200 hover:scale-110 hover:bg-foreground hover:text-background active:scale-95"
      >
        <ChevronLeft size={18} className={cn("transition-transform duration-300", collapsed && "rotate-180")} />
      </button>

      <aside className={cn("flex h-full flex-col overflow-y-auto overflow-x-hidden border-r border-border bg-sidebar text-sidebar-foreground", collapsed ? "p-3" : "p-4")}>
        <Link href="/new-task" className={cn("flex items-center gap-2", collapsed && "justify-center")} aria-label="Inicio de MAKO">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={LOGO} alt="MAKO" className={cn("w-auto invert transition-all dark:invert-0", collapsed ? "h-8" : "h-9")} />
          {!collapsed && <span className="text-lg font-semibold tracking-tight">MAKO</span>}
        </Link>

        <nav className="mt-8 flex flex-col gap-1">
          {SECTIONS.map((s) => {
            const Icon = s.icon;
            const active = current?.key === s.key;
            return (
              <Link
                key={s.key}
                href={s.href}
                title={collapsed ? s.label : undefined}
                className={cn(
                  "group relative flex items-center rounded-xl py-2.5 text-sm transition-colors",
                  collapsed ? "justify-center px-2" : "gap-3 px-3",
                  active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {active && <motion.span layoutId="sidebar-active" className="liquid-glass absolute inset-0 rounded-xl" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                <Icon size={18} className="relative shrink-0 transition-transform duration-200 group-hover:scale-110" />
                {!collapsed && (
                  <span className="relative flex flex-col leading-tight">
                    <span className="font-medium">{s.label}</span>
                    <span className="text-[11px] font-normal text-muted-foreground">{s.hint}</span>
                  </span>
                )}
                {s.key === "tasks" && pending > 0 && (
                  <span className={cn("rounded-full bg-foreground px-1.5 py-0.5 text-[10px] font-semibold text-background", collapsed ? "absolute right-1 top-1" : "relative ml-auto")}>{pending}</span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto pt-6">
          <UserCard collapsed={collapsed} />
        </div>

        <div className={cn("flex items-center pt-4 text-xs text-muted-foreground", collapsed ? "flex-col gap-2" : "justify-between")}>
          {!collapsed && <span>De la idea a la acción.</span>}
          <button
            type="button"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="rounded-md border border-border p-2 text-foreground hover:bg-accent"
            aria-label="Cambiar tema"
          >
            {!mounted ? <Sun size={14} className="opacity-0" /> : theme === "dark" ? <Sun size={14} /> : <Moon size={14} />}
          </button>
        </div>
      </aside>
    </div>
  );
}
