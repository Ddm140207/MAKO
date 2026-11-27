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