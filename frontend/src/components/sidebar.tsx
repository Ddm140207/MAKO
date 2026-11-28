"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
// plain img (next/image optimizer 404s with basePath)
import { useTheme } from "next-themes";
import { LayoutDashboard, PlusCircle, ListTodo, Briefcase, Building2, Wallet, BarChart3, ShoppingCart, CheckCircle, Phone, ScrollText, HardDrive, Sun, Moon, PanelLeftClose, PanelLeftOpen, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";
import GlassUserMenu from "@/components/aicanvas/glass-user-menu";

const groups = [
  {
    label: "Workspace",
    items: [
      { href: "/new-task", label: "New Task", icon: PlusCircle },
      { href: "/overview", label: "Overview", icon: LayoutDashboard },
      { href: "/tasks", label: "Task Center", icon: ListTodo },
      { href: "/operations", label: "Operations", icon: Briefcase },
    ],
  },
  {
    label: "Commerce",
    items: [
      { href: "/suppliers", label: "Supplier Network", icon: Building2 },
      { href: "/procurement", label: "Procurement", icon: ShoppingCart },
      { href: "/approvals", label: "Approvals", icon: CheckCircle },
      { href: "/calls", label: "Communication", icon: Phone },
    ],
  },
  {
    label: "Finance",
    items: [
      { href: "/treasury", label: "Treasury", icon: Wallet },
      { href: "/analytics", label: "Analytics", icon: BarChart3 },
    ],
  },
  {
    label: "System",
    items: [
      { href: "/audit", label: "Audit Log", icon: ScrollText },
      { href: "/storage", label: "Knowledge", icon: HardDrive },
    ],
  },
];

interface SidebarProps {
  collapsed: boolean;
  hidden: boolean;
  onToggleCollapsed: () => void;
  onHide: () => void;
}

export default function Sidebar({ collapsed, hidden, onToggleCollapsed, onHide }: SidebarProps) {
  const path = usePathname();
  const { theme, setTheme } = useTheme();

  if (hidden) return null;

  return (
    <aside className={cn("shrink-0 border-r border-border bg-sidebar text-sidebar-foreground transition-all duration-200", collapsed ? "w-[72px] p-3" : "w-64 p-4")}>
      <div className={cn("flex items-center", collapsed ? "justify-center" : "justify-between")}>
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/app/assets/mako-logo.png" alt="MAKO" width={30} height={30} className="rounded h-7 w-auto" />
          {!collapsed && (
            <div>
              <div className="font-semibold tracking-tight">MAKO</div>
            </div>
          )}
        </div>
        {!collapsed && (
          <div className="flex items-center gap-1">
            <button type="button" onClick={onToggleCollapsed} className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground" aria-label="Collapse sidebar">
              <PanelLeftClose size={15} />
            </button>
            <button type="button" onClick={onHide} className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground" aria-label="Hide sidebar">
              <EyeOff size={15} />
            </button>
          </div>
        )}
      </div>

      {collapsed && (
        <button type="button" onClick={onToggleCollapsed} className="mx-auto mt-4 block rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground" aria-label="Expand sidebar">
          <PanelLeftOpen size={15} />
        </button>
      )}

      {!collapsed && (
        <div className="mt-4">
          <GlassUserMenu />
        </div>
      )}
      <nav className="mt-6 flex flex-col gap-5">
        {groups.map((group) => (
          <div key={group.label}>
            {!collapsed && <div className="mb-1 px-3 text-[10px] font-medium uppercase tracking-widest text-muted-foreground">{group.label}</div>}
            <div className="flex flex-col gap-0.5">
              {group.items.map((it) => {
                const Icon = it.icon;
                const active = path === it.href;
                return (
                  <Link
                    key={it.href}
                    href={it.href}
                    title={collapsed ? it.label : undefined}
                    className={cn(
                      "flex items-center rounded-md py-2 text-sm transition",
                      collapsed ? "justify-center px-2" : "gap-3 px-3",
                      active ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground"
                    )}
                  >
                    <Icon size={16} />
                    {!collapsed && it.label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className={cn("mt-auto flex items-center text-xs text-muted-foreground", collapsed ? "flex-col gap-2 pt-6" : "justify-between pt-6")}>
        {!collapsed && <span>From intent to execution.</span>}
        <button
          type="button"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="rounded-md border border-border p-2 text-foreground hover:bg-accent"
          aria-label="Toggle theme"
        >
          {theme === "dark" ? <Sun size={14} /> : <Moon size={14} />}
        </button>
      </div>
    </aside>
  );
}
