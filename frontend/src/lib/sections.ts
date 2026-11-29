import { useMemo } from "react";
import { Bot, Building2, Home, ListChecks, Settings, Wallet, type LucideIcon } from "lucide-react";
import { useLang } from "@/components/providers/language-provider";

export type SectionTab = { href: string; label: string };
export type Section = { key: string; label: string; hint: string; icon: LucideIcon; href: string; tabs: SectionTab[] };

type Translate = (key: string, fallback?: string) => string;
type Localized<T> = Omit<T, "label"> & { labelKey: string; labelFallback: string };
type SectionDefinition = Omit<Section, "label" | "hint" | "tabs"> & {
  labelKey: string;
  labelFallback: string;
  hintKey: string;
  hintFallback: string;
  tabs: Localized<SectionTab>[];
};

/** The whole app in 5 places. Every old screen is now a tab inside one of them. */
const SECTION_DEFINITIONS: SectionDefinition[] = [
  {
    key: "mako",
    labelKey: "shell.section.mako.label",
    labelFallback: "Mako AI",
    hintKey: "shell.section.mako.hint",
    hintFallback: "Chat with MAKO",
    icon: Bot,
    href: "/new-task",
    tabs: [
      { href: "/new-task", labelKey: "shell.section.mako.tab.newTask", labelFallback: "New request" },
    ],
  },
  {
    key: "home",
    labelKey: "shell.section.home.label",
    labelFallback: "Home",
    hintKey: "shell.section.home.hint",
    hintFallback: "Workspace overview",
    icon: Home,
    href: "/overview",
    tabs: [
      { href: "/overview", labelKey: "shell.section.home.tab.overview", labelFallback: "Overview" },
      { href: "/analytics", labelKey: "shell.section.home.tab.analytics", labelFallback: "Reports" },
    ],
  },
  {
    key: "tasks",
    labelKey: "shell.section.tasks.label",
    labelFallback: "Tasks",
    hintKey: "shell.section.tasks.hint",
    hintFallback: "What MAKO is working on",
    icon: ListChecks,
    href: "/tasks",
    tabs: [
      { href: "/tasks", labelKey: "shell.section.tasks.tab.tasks", labelFallback: "In progress" },
      { href: "/operations", labelKey: "shell.section.tasks.tab.operations", labelFallback: "Orders" },
      { href: "/approvals", labelKey: "shell.section.tasks.tab.approvals", labelFallback: "Awaiting approval" },
    ],
  },
  {
    key: "suppliers",
    labelKey: "shell.section.suppliers.label",
    labelFallback: "Suppliers",
    hintKey: "shell.section.suppliers.hint",
    hintFallback: "Who you buy from",
    icon: Building2,
    href: "/suppliers",
    tabs: [
      { href: "/suppliers", labelKey: "shell.section.suppliers.tab.suppliers", labelFallback: "Suppliers" },
      { href: "/procurement", labelKey: "shell.section.suppliers.tab.procurement", labelFallback: "Purchase requests" },
      { href: "/calls", labelKey: "shell.section.suppliers.tab.calls", labelFallback: "Calls" },
    ],
  },
  {
    key: "money",
    labelKey: "shell.section.money.label",
    labelFallback: "Money",
    hintKey: "shell.section.money.hint",
    hintFallback: "Payments and balance",
    icon: Wallet,
    href: "/treasury",
    tabs: [
      { href: "/treasury", labelKey: "shell.section.money.tab.treasury", labelFallback: "Wallet and payments" },
    ],
  },
  {
    key: "settings",
    labelKey: "shell.section.settings.label",
    labelFallback: "Settings",
    hintKey: "shell.section.settings.hint",
    hintFallback: "Account and connections",
    icon: Settings,
    href: "/settings",
    tabs: [
      { href: "/settings", labelKey: "shell.section.settings.tab.account", labelFallback: "Account" },
      { href: "/audit", labelKey: "shell.section.settings.tab.audit", labelFallback: "Activity log" },
    ],
  },
];

function localize(definitions: SectionDefinition[], t: Translate): Section[] {
  return definitions.map(({ labelKey, labelFallback, hintKey, hintFallback, tabs, ...rest }) => ({
    ...rest,
    label: t(labelKey, labelFallback),
    hint: t(hintKey, hintFallback),
    tabs: tabs.map(({ href, labelKey: tabKey, labelFallback: tabFallback }) => ({
      href,
      label: t(tabKey, tabFallback),
    })),
  }));
}

const englishT: Translate = (_key, fallback) => fallback ?? "";

/** English default for non-React consumers; useSections() for rendered labels. */
export const SECTIONS: Section[] = localize(SECTION_DEFINITIONS, englishT);

/** Sections with every visible label in the active language. */
export function useSections(): Section[] {
  const { t } = useLang();
  return useMemo(() => localize(SECTION_DEFINITIONS, t), [t]);
}

export function sectionFor(path: string): Section | undefined {
  return SECTIONS.find((s) => s.tabs.some((t) => path === t.href || path.startsWith(t.href + "/")));
}
