"use client";
import { useSyncExternalStore } from "react";

export type GreetingTranslate = (key: string, fallback?: string) => string;

const noop = () => () => {};

/** English default keeps the hook usable without a translator. */
const defaultTranslate: GreetingTranslate = (_key, fallback) => fallback ?? "";

const PHRASES: { key: string; fallback: string }[] = [
  { key: "shell.greeting.phrase.1", fallback: "You set the goal, MAKO does the heavy lifting." },
  { key: "shell.greeting.phrase.2", fallback: "Less paperwork, more business." },
  { key: "shell.greeting.phrase.3", fallback: "Today is a good day to close a great deal." },
  { key: "shell.greeting.phrase.4", fallback: "Tell me what you need and I'll take care of it." },
  { key: "shell.greeting.phrase.5", fallback: "Your supply chain, on autopilot." },
  { key: "shell.greeting.phrase.6", fallback: "Good suppliers, good prices, no headaches." },
  { key: "shell.greeting.phrase.7", fallback: "What matters first: tell me what you need." },
];

/**
 * Time-of-day greeting and a phrase that changes every day.
 * Uses useSyncExternalStore so the server render stays neutral and there is no hydration mismatch.
 */
export function useGreeting(firstName?: string, t: GreetingTranslate = defaultTranslate) {
  const hour = useSyncExternalStore(noop, () => new Date().getHours(), () => -1);
  const day = useSyncExternalStore(noop, () => Math.floor(Date.now() / 86_400_000), () => 0);
  const hello =
    hour < 0
      ? t("shell.greeting.hello", "Hello")
      : hour >= 5 && hour < 12
        ? t("shell.greeting.morning", "Good morning")
        : hour >= 12 && hour < 19
          ? t("shell.greeting.afternoon", "Good afternoon")
          : t("shell.greeting.evening", "Good evening");
  const phraseData = PHRASES[day % PHRASES.length];
  return { greeting: firstName ? `${hello}, ${firstName}` : hello, phrase: t(phraseData.key, phraseData.fallback) };
}
