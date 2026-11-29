import axios from "axios";
import { dictionaries, isLang, type Lang } from "@/lib/i18n";

export const API_BASE = process.env.NEXT_PUBLIC_API_URL || "https://mako-backend-838539051108.us-central1.run.app";
export const __BUILD_MARKER__ = "BUILD_MARKER_20261129";

export const api = axios.create({
  baseURL: API_BASE,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const t = localStorage.getItem("mako_token");
    if (t) config.headers.Authorization = `Bearer ${t}`;
  }
  return config;
});

export function setToken(t: string) {
  localStorage.setItem("mako_token", t);
}
export function clearToken() {
  localStorage.removeItem("mako_token");
}
export function getToken() {
  return typeof window !== "undefined" ? localStorage.getItem("mako_token") : null;
}

const BACKEND_ERRORS: Record<string, string> = {
  "Invalid credentials": "core.error.invalidCredentials",
  "Email already registered": "core.error.emailRegistered",
  "Invalid Google credential": "core.error.invalidGoogle",
  "Google email not verified": "core.error.googleEmailUnverified",
  "Google login not configured": "core.error.googleNotConfigured",
  "Account disabled": "core.error.accountDisabled",
  "Missing bearer token": "core.error.sessionExpired",
  "Invalid token": "core.error.sessionExpired",
  "Insufficient role": "core.error.insufficientRole",
  "exceeds max transaction": "core.error.maxTransaction",
  "exceeds daily limit": "core.error.dailyLimit",
  "exceeds monthly budget": "core.error.monthlyBudget",
};

/** Error message in the active language for an axios error, with a fallback if it is unknown. */
export function errorText(err: unknown, fallback: string): string {
  const detail = (err as { response?: { data?: { detail?: unknown } } })?.response?.data?.detail;
  if (typeof detail !== "string") return fallback;
  const key = BACKEND_ERRORS[detail];
  if (!key) return fallback;
  const saved = typeof window !== "undefined" ? localStorage.getItem("mako_lang") : null;
  const lang: Lang = isLang(saved) ? saved : "en";
  return dictionaries[lang][key] ?? fallback;
}
