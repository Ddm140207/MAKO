"use client";

import { createContext, useCallback, useContext, useEffect, useSyncExternalStore } from "react";
import { isLang, translate, type Lang } from "@/lib/i18n";

type LanguageContextValue = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  /** Look up a translated string. The English fallback keeps the UI readable if a key is missing. */
  t: (key: string, fallback?: string) => string;
};

const LanguageContext = createContext<LanguageContextValue>({
  lang: "en",
  setLang: () => {},
  toggleLang: () => {},
  t: (key, fallback) => fallback ?? key,
});

const LANG_EVENT = "mako-lang-change";

function subscribe(cb: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(LANG_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(LANG_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

/** English is the default; a stored Spanish preference is applied after hydration. */
function snapshot(): Lang {
  try {
    const saved = localStorage.getItem("mako_lang");
    return isLang(saved) ? saved : "en";
  } catch {
    return "en";
  }
}

function serverSnapshot(): Lang {
  return "en";
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const lang = useSyncExternalStore<Lang>(subscribe, snapshot, serverSnapshot);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    try {
      localStorage.setItem("mako_lang", next);
    } catch {
      // Ignore storage failures; the in-memory store still updates.
    }
    if (typeof window !== "undefined") window.dispatchEvent(new Event(LANG_EVENT));
  }, []);

  const t = useCallback((key: string, fallback?: string) => translate(lang, key, fallback), [lang]);
  const toggleLang = useCallback(() => setLang(lang === "en" ? "es" : "en"), [lang, setLang]);

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLang(): LanguageContextValue {
  return useContext(LanguageContext);
}
