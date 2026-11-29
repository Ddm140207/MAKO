"use client";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

/** The signed-in user: full name, first name and email. */
export function useMe() {
  const { data, isLoading } = useQuery({
    queryKey: ["me"],
    queryFn: async () => (await api.get("/api/v1/auth/me")).data as { full_name?: string; email?: string },
    staleTime: 0,
    refetchOnMount: "always",
  });
  const name = (data?.full_name ?? "").trim();
  return { name, firstName: name.split(" ")[0] ?? "", email: data?.email ?? "", isLoading };
}
