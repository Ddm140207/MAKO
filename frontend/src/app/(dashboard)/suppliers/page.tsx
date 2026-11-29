"use client";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AnimatePresence, motion } from "framer-motion";
import { BadgeCheck, Building2, ExternalLink, Plus } from "lucide-react";
import { api } from "@/lib/api";
import { useLang } from "@/components/providers/language-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EmptyState, Item, PageHeader, Panel, SkeletonCards, Stagger } from "@/components/ui-kit";
import type { Supplier } from "@/types";

type FormValues = {
  name: string;
  country?: string;
  website?: string;
};

export default function SuppliersPage() {
  const { t } = useLang();
  const schema = z.object({
    name: z.string().min(1, t("trade.suppliers.nameRequired", "Enter a name")),
    country: z.string().optional(),
    website: z.string().optional(),
  });
  const qc = useQueryClient();
  const [adding, setAdding] = useState(false);
  const { data, isLoading } = useQuery({ queryKey: ["suppliers"], queryFn: async () => (await api.get("/api/v1/suppliers")).data });
  const suppliers: Supplier[] = Array.isArray(data) ? data : [];
  const form = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { name: "", country: "", website: "" } });

  const create = useMutation({
    mutationFn: async (v: FormValues) => api.post("/api/v1/suppliers", v),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["suppliers"] });
      form.reset();
      setAdding(false);
    },
  });
  const verify = useMutation({
    mutationFn: async (id: string) => api.patch(`/api/v1/suppliers/${id}/qualify`, { verified: true }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["suppliers"] }),
  });

  return (
    <Stagger className="space-y-6">
      <Item>
        <PageHeader
          title={t("trade.suppliers.title", "Suppliers")}
          subtitle={t("trade.suppliers.subtitle", "The companies MAKO can buy from. It finds them for you, and you can add your own.")}
          action={
            <Button className="gap-2" onClick={() => setAdding((v) => !v)}>
              <Plus className="h-4 w-4" /> {t("trade.suppliers.addSupplier", "Add supplier")}
            </Button>
          }
        />
      </Item>

      <AnimatePresence initial={false}>
        {adding && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
            <Panel title={t("trade.suppliers.newSupplier", "New supplier")}>
              <form onSubmit={form.handleSubmit((v) => create.mutate(v))} className="grid gap-4 sm:grid-cols-3" noValidate>
                <div className="space-y-1.5">
                  <Label>{t("trade.suppliers.companyName", "Company name")}</Label>
                  <Input placeholder="Sunpower Ltd." className="h-10" {...form.register("name")} />
                  {form.formState.errors.name && <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label>{t("trade.suppliers.country", "Country")}</Label>
                  <Input placeholder="Vietnam" className="h-10" {...form.register("country")} />
                </div>
                <div className="space-y-1.5">
                  <Label>{t("trade.suppliers.website", "Website")}</Label>
                  <Input placeholder="sunpower.com" className="h-10" {...form.register("website")} />
                </div>
                <div className="flex gap-2 sm:col-span-3">
                  <Button type="submit" disabled={create.isPending}>{t("trade.suppliers.save", "Save")}</Button>
                  <Button type="button" variant="ghost" onClick={() => setAdding(false)}>{t("trade.suppliers.cancel", "Cancel")}</Button>
                </div>
              </form>
            </Panel>
          </motion.div>
        )}
      </AnimatePresence>

      {isLoading ? (
        <SkeletonCards n={6} cols="md:grid-cols-2 xl:grid-cols-3" />
      ) : suppliers.length === 0 ? (
        <Item>
          <EmptyState icon={Building2} title={t("trade.suppliers.emptyTitle", "No suppliers yet")} text={t("trade.suppliers.emptyText", "Ask MAKO to find suppliers for what you need, or add one yourself.")} href="/new-task" cta={t("trade.suppliers.emptyCta", "Make a request")} />
        </Item>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {suppliers.map((s) => (
            <Item key={s.id}>
              <div className="liquid-glass flex h-full flex-col gap-4 rounded-2xl p-5 transition-transform duration-200 hover:-translate-y-0.5">
                <div className="flex items-start gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-foreground text-sm font-semibold text-background">
                    {s.name.slice(0, 2).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-medium">{s.name}</p>
                    <p className="truncate text-sm text-muted-foreground">{s.country || t("trade.suppliers.countryUnspecified", "Country not specified")}</p>
                  </div>
                  {s.verified && <BadgeCheck className="ml-auto h-5 w-5 shrink-0" aria-label={t("trade.suppliers.verified", "Verified")} />}
                </div>
                <div className="mt-auto flex items-center justify-between gap-2">
                  {s.website ? (
                    <a
                      href={s.website.startsWith("http") ? s.website : `https://${s.website}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1 truncate text-xs text-muted-foreground hover:text-foreground"
                    >
                      {s.website.replace(/^https?:\/\//, "")} <ExternalLink className="h-3 w-3" />
                    </a>
                  ) : (
                    <span />
                  )}
                  {!s.verified && (
                    <Button size="sm" variant="secondary" onClick={() => verify.mutate(s.id)} disabled={verify.isPending}>
                      {t("trade.suppliers.markVerified", "Mark as verified")}
                    </Button>
                  )}
                </div>
              </div>
            </Item>
          ))}
        </div>
      )}
    </Stagger>
  );
}