import { Building2, Home, ListChecks, Settings, Wallet, type LucideIcon } from "lucide-react";

export type SectionTab = { href: string; label: string };
export type Section = { key: string; label: string; hint: string; icon: LucideIcon; href: string; tabs: SectionTab[] };

/** The whole app in 5 places. Every old screen is now a tab inside one of them. */
export const SECTIONS: Section[] = [
  {
    key: "home",
    label: "Home",
    hint: "Ask MAKO for something",
    icon: Home,
    href: "/new-task",
    tabs: [
      { href: "/new-task", label: "New request" },
      { href: "/overview", label: "Summary" },
    ],
  },
  {
    key: "tasks",
    label: "Tasks",
    hint: "What MAKO is doing",
    icon: ListChecks,
    href: "/tasks",
    tabs: [
      { href: "/tasks", label: "In progress" },
      { href: "/operations", label: "Orders" },
      { href: "/approvals", label: "Needs your OK" },
    ],
  },
  {
    key: "suppliers",
    label: "Suppliers",
    hint: "Who you buy from",
    icon: Building2,
    href: "/suppliers",
    tabs: [
      { href: "/suppliers", label: "Suppliers" },
      { href: "/procurement", label: "Purchase requests" },
      { href: "/calls", label: "Calls" },
    ],
  },
  {
    key: "money",
    label: "Money",
    hint: "Payments and balance",
    icon: Wallet,
    href: "/treasury",
    tabs: [
      { href: "/treasury", label: "Wallet & payments" },
      { href: "/analytics", label: "Reports" },
    ],
  },
  {
    key: "settings",
    label: "Settings",
    hint: "Account and connections",
    icon: Settings,
    href: "/settings",
    tabs: [
      { href: "/settings", label: "Account" },
      { href: "/integrations", label: "Connections" },
      { href: "/agents", label: "AI team" },
      { href: "/audit", label: "Activity log" },
      { href: "/subscriptions", label: "Plan" },
      { href: "/notifications", label: "Notifications" },
    ],
  },
];

export function sectionFor(path: string): Section | undefined {
  return SECTIONS.find((s) => s.tabs.some((t) => path === t.href || path.startsWith(t.href + "/")));
}
