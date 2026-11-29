import { Bot, Building2, Home, ListChecks, Settings, Wallet, type LucideIcon } from "lucide-react";

export type SectionTab = { href: string; label: string };
export type Section = { key: string; label: string; hint: string; icon: LucideIcon; href: string; tabs: SectionTab[] };

/** The whole app in 5 places. Every old screen is now a tab inside one of them. */
export const SECTIONS: Section[] = [
  {
    key: "mako",
    label: "Mako AI",
    hint: "Chat con MAKO",
    icon: Bot,
    href: "/new-task",
    tabs: [
      { href: "/new-task", label: "Nueva solicitud" },
    ],
  },
  {
    key: "home",
    label: "Inicio",
    hint: "Resumen del espacio",
    icon: Home,
    href: "/overview",
    tabs: [
      { href: "/overview", label: "Resumen" },
      { href: "/analytics", label: "Reportes" },
    ],
  },
  {
    key: "tasks",
    label: "Tareas",
    hint: "Lo que hace MAKO",
    icon: ListChecks,
    href: "/tasks",
    tabs: [
      { href: "/tasks", label: "En curso" },
      { href: "/operations", label: "Pedidos" },
      { href: "/approvals", label: "Por aprobar" },
    ],
  },
  {
    key: "suppliers",
    label: "Proveedores",
    hint: "A quién le compras",
    icon: Building2,
    href: "/suppliers",
    tabs: [
      { href: "/suppliers", label: "Proveedores" },
      { href: "/procurement", label: "Solicitudes de compra" },
      { href: "/calls", label: "Llamadas" },
    ],
  },
  {
    key: "money",
    label: "Dinero",
    hint: "Pagos y saldo",
    icon: Wallet,
    href: "/treasury",
    tabs: [
      { href: "/treasury", label: "Billetera y pagos" },
    ],
  },
  {
    key: "settings",
    label: "Ajustes",
    hint: "Cuenta y conexiones",
    icon: Settings,
    href: "/settings",
    tabs: [
      { href: "/settings", label: "Cuenta" },
      { href: "/audit", label: "Registro de actividad" },
    ],
  },
];

export function sectionFor(path: string): Section | undefined {
  return SECTIONS.find((s) => s.tabs.some((t) => path === t.href || path.startsWith(t.href + "/")));
}
