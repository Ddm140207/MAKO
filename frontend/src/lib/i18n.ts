import enCore from "@/i18n/messages/en.core.json";
import esCore from "@/i18n/messages/es.core.json";
import enShell from "@/i18n/messages/en.shell.json";
import esShell from "@/i18n/messages/es.shell.json";
import enTrade from "@/i18n/messages/en.trade.json";
import esTrade from "@/i18n/messages/es.trade.json";
import enSystem from "@/i18n/messages/en.system.json";
import esSystem from "@/i18n/messages/es.system.json";

export type Lang = "en" | "es";

export const LANGUAGES: ReadonlyArray<{ code: Lang; label: string; short: string }> = [
  { code: "en", label: "English", short: "EN" },
  { code: "es", label: "Español", short: "ES" },
];

/** Flat dictionaries. Each namespace owns a unique key prefix to avoid collisions. */
export const dictionaries: Record<Lang, Record<string, string>> = {
  en: {
    ...(enCore as Record<string, string>),
    ...(enShell as Record<string, string>),
    ...(enTrade as Record<string, string>),
    ...(enSystem as Record<string, string>),
  },
  es: {
    ...(esCore as Record<string, string>),
    ...(esShell as Record<string, string>),
    ...(esTrade as Record<string, string>),
    ...(esSystem as Record<string, string>),
  },
};

export function isLang(value: string | null): value is Lang {
  return value === "en" || value === "es";
}

export function translate(lang: Lang, key: string, fallback?: string): string {
  return dictionaries[lang][key] ?? fallback ?? key;
}
