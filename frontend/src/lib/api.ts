import axios from "axios";

export const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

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
  "Invalid credentials": "Correo o contraseña incorrectos.",
  "Email already registered": "Ese correo ya tiene una cuenta. Inicia sesión.",
  "Invalid Google credential": "No pudimos verificar tu cuenta de Google. Inténtalo de nuevo.",
  "Google email not verified": "Tu correo de Google no está verificado.",
  "Google login not configured": "El inicio con Google todavía no está activado.",
  "Account disabled": "Esta cuenta está desactivada.",
  "Missing bearer token": "Tu sesión venció. Inicia sesión de nuevo.",
  "Invalid token": "Tu sesión venció. Inicia sesión de nuevo.",
  "Insufficient role": "No tienes permiso para hacer esto.",
  "exceeds max transaction": "El monto supera el máximo permitido por transacción.",
  "exceeds daily limit": "El monto supera el límite diario.",
  "exceeds monthly budget": "El monto supera el presupuesto mensual.",
};

/** Mensaje en español para un error de axios, con respaldo si no lo conocemos. */
export function errorText(err: unknown, fallback: string): string {
  const detail = (err as { response?: { data?: { detail?: unknown } } })?.response?.data?.detail;
  if (typeof detail === "string") return BACKEND_ERRORS[detail] ?? fallback;
  return fallback;
}
