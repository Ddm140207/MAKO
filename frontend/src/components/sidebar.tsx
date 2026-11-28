"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { motion } from "framer-motion";
import { useSyncExternalStore } from "react";
import { Sun, Moon, PanelLeftClose, PanelLeftOpen, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { SECTIONS, sectionFor } from "@/lib/sections";
import { usePendingApprovals } from "@/components/section-tabs";
import UserCard from "@/components/user-card";

// next.config.ts uses basePath "/app"; a plain <img> does not add it automatically
const LOGO = "/app/assets/mako-logo.png";

interface SidebarProps {
  collapsed: boolean;
  hidden: boolean;
  onToggleCollapsed: () => void;
  onHide: () => void;
}

export default function Sidebar({ collapsed, hidden, onToggleCollapsed, onHide }: SidebarProps) {
  const path = usePathname();
  const { theme, setTheme } = useTheme();
  // the theme is only known in the browser; render the icon after mount to avoid a hydration mismatch
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);
  const current = sectionFor(path);
  const pending = usePendingApprovals();

  if (hidden) return null;

  return (
    <aside className={cn("sticky top-0 flex h-screen shrink-0 flex-col overflow-y-auto border-r border-border bg-sidebar text-sidebar-foreground transition-all duration-200", collapsed ? "w-[72px] p-3" : "w-60 p-4")}>
      <div className={cn("flex items-center", collapsed ? "justify-center" : "justify-between")}>
        <Link href="/new-task" className="flex items-center gap-2" aria-label="Inicio de MAKO">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={LOGO} alt="MAKO" className={cn("h-9 w-auto invert dark:invert-0", collapsed && "h-8")} />
          {!collapsed && <span className="text-lg font-semibold tracking-tight">MAKO</span>}
        </Link>
        {!collapsed && (
          <div className="flex items-center gap-1">
            <button type="button" onClick={onToggleCollapsed} className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground" aria-label="Contraer menú">
              <PanelLeftClose size={15} />
            </button>
            <button type="button" onClick={onHide} className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground" aria-label="Ocultar menú">
              <EyeOff size={15} />
            </button>
          </div>
        )}
      </div>

      {collapsed && (
        <button type="button" onClick={onToggleCollapsed} className="mx-auto mt-4 block rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground" aria-label="Expandir menú">
          <PanelLeftOpen size={15} />
        </button>
      )}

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
              <Icon size={18} className="relative transition-transform duration-200 group-hover:scale-110" />
              {!collapsed && (
                <span className="relative flex flex-col leading-tight">
                  <span className="font-medium">{s.label}</span>
                  <span className="text-[11px] font-normal text-muted-foreground">{s.hint}</span>
                </span>
              )}
              {s.key === "tasks" && pending > 0 && (
                <span className={cn("relative rounded-full bg-foreground px-1.5 py-0.5 text-[10px] font-semibold text-background", collapsed ? "absolute right-1 top-1" : "ml-auto")}>{pending}</span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto pt-6"><UserCard collapsed={collapsed} /></div>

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
  );
}
