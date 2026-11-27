"use client";
import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { API_BASE } from "@/lib/api";

export function useEventStream() {
  const qc = useQueryClient();
  useEffect(() => {
    const token = localStorage.getItem("mako_token");
    if (!token) return;
    const es = new EventSource(`${API_BASE}/api/v1/events/stream?token=${token}`);
    // EventSource cannot set headers; backend currently requires bearer header, so this may fail.
    // We keep hook for future; invalidate on any message.
    es.onmessage = () => {
      qc.invalidateQueries();
    };
    return () => es.close();
  }, [qc]);
}