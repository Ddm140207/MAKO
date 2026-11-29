"use client";
import { useEffect, useState } from "react";
import { API_BASE } from "@/lib/api";

/** The signed-in user: full name, first name and email. */
export function useMe() {
  const [data, setData] = useState<{ full_name?: string; email?: string } | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      const cached = localStorage.getItem("mako_user");
      return cached ? JSON.parse(cached) : null;
    } catch {
      return null;
    }
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const token = typeof window !== "undefined" ? localStorage.getItem("mako_token") : null;
    if (!token) { return; }
    (async () => {
      setIsLoading(true);
      try {
        const resp = await fetch(`${API_BASE}/api/v1/auth/me`, {
          headers: { Authorization: "Bearer " + token },
        });
        const json = await resp.json();
        if (!cancelled) {
          setData(json);
          try { localStorage.setItem("mako_user", JSON.stringify(json)); } catch {}
        }
      } catch {
        // ignore
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const name = (data?.full_name ?? "").trim();
  return { name, firstName: name.split(" ")[0] ?? "", email: data?.email ?? "", isLoading: isLoading && !data };
}
