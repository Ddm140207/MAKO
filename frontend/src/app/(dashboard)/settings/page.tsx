"use client";
import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { api } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { LANGUAGES } from "@/lib/i18n";
import { useLang } from "@/components/providers/language-provider";
import { AnimatePresence, motion } from "framer-motion";
import { Building2, ChevronDown, Languages, Shield, User, Users } from "lucide-react";

export default function SettingsPage() {
  const qc = useQueryClient();
  const { t, lang, setLang } = useLang();
  const [open, setOpen] = useState<string>("");

  const inviteSchema = z.object({ email: z.string().email(t("core.validation.email", "Enter a valid email")), role: z.string().min(1) });
  const profileSchema = z.object({ full_name: z.string().min(1) });
  const orgSchema = z.object({
    company_name: z.string().optional(),
    website: z.string().optional(),
    country: z.string().optional(),
    currency: z.string().optional(),
    timezone: z.string().optional(),
    default_incoterm: z.string().optional(),
    notification_email: z.string().optional(),
    procurement_notes: z.string().optional(),
  });
  const policySchema = z.object({
    monthly_budget_usd: z.number().min(0),
    daily_limit_usd: z.number().min(0),
    max_transaction_usd: z.number().min(0),
    approval_threshold_usd: z.number().min(0),
  });

  const sections = [
    { id: "profile", title: t("core.settings.section.profile.title", "Profile"), description: t("core.settings.section.profile.description", "Your name and personal account details."), icon: User },
    { id: "organization", title: t("core.settings.section.organization.title", "Company"), description: t("core.settings.section.organization.description", "Your company details and preferences."), icon: Building2 },
    { id: "team", title: t("core.settings.section.team.title", "Team and invitations"), description: t("core.settings.section.team.description", "Members, roles and access."), icon: Users },
    { id: "finance", title: t("core.settings.section.finance.title", "Finance and security"), description: t("core.settings.section.finance.description", "Spending limits and approvals."), icon: Shield },
    { id: "language", title: t("core.settings.section.language.title", "Language"), description: t("core.settings.section.language.description", "Choose your preferred language."), icon: Languages },
  ];

  const { data: members } = useQuery({ queryKey: ["members"], queryFn: async () => (await api.get("/api/v1/members")).data });
  const { data: invites } = useQuery({ queryKey: ["invites"], queryFn: async () => (await api.get("/api/v1/members/invitations")).data });
  const { data: orgData } = useQuery({ queryKey: ["org-settings"], queryFn: async () => (await api.get("/api/v1/organization/settings")).data });
  const { data: profile } = useQuery({ queryKey: ["profile"], queryFn: async () => (await api.get("/api/v1/auth/me")).data });
  const { data: policy } = useQuery({ queryKey: ["policy"], queryFn: async () => (await api.get("/api/v1/treasury/policy")).data });
  const memberList = Array.isArray(members) ? members : [];
  const inviteList = Array.isArray(invites) ? invites : [];

  const inviteForm = useForm<z.infer<typeof inviteSchema>>({ resolver: zodResolver(inviteSchema), defaultValues: { email: "", role: "member" } });
  const profileForm = useForm<z.infer<typeof profileSchema>>({ resolver: zodResolver(profileSchema), defaultValues: { full_name: "" } });
  const orgForm = useForm<z.infer<typeof orgSchema>>({ resolver: zodResolver(orgSchema), defaultValues: {} });
  const policyForm = useForm<z.infer<typeof policySchema>>({ resolver: zodResolver(policySchema), defaultValues: { monthly_budget_usd: 0, daily_limit_usd: 0, max_transaction_usd: 0, approval_threshold_usd: 0 } });

  useEffect(() => {
    if (profile) profileForm.reset({ full_name: profile.full_name || "" });
  }, [profile, profileForm]);

  useEffect(() => {
    if (orgData) orgForm.reset({ ...(orgData.settings || {}) });
  }, [orgData, orgForm]);

  useEffect(() => {
    if (policy) policyForm.reset({
      monthly_budget_usd: policy.monthly_budget_usd || 0,
      daily_limit_usd: policy.daily_limit_usd || 0,
      max_transaction_usd: policy.max_transaction_usd || 0,
      approval_threshold_usd: policy.approval_threshold_usd || 0,
    });
  }, [policy, policyForm]);

  const invite = useMutation({ mutationFn: async (v: z.infer<typeof inviteSchema>) => api.post("/api/v1/members/invite", v), onSuccess: () => { qc.invalidateQueries({ queryKey: ["invites"] }); inviteForm.reset(); } });
  const acceptInvite = useMutation({ mutationFn: async (token: string) => api.post(`/api/v1/members/invitations/${token}/accept`), onSuccess: () => qc.invalidateQueries({ queryKey: ["members"] }) });
  const updateProfile = useMutation({ mutationFn: async (v: z.infer<typeof profileSchema>) => api.patch("/api/v1/auth/profile", v), onSuccess: () => qc.invalidateQueries({ queryKey: ["profile"] }) });
  const saveOrg = useMutation({ mutationFn: async (v: z.infer<typeof orgSchema>) => api.put("/api/v1/organization/settings", { settings: v }), onSuccess: () => qc.invalidateQueries({ queryKey: ["org-settings"] }) });
  const savePolicy = useMutation({ mutationFn: async (v: z.infer<typeof policySchema>) => api.put("/api/v1/treasury/policy", v), onSuccess: () => qc.invalidateQueries({ queryKey: ["policy"] }) });
  const updateRole = useMutation({ mutationFn: async ({ id, role }: { id: string; role: string }) => api.patch(`/api/v1/members/${id}/role`, { role }), onSuccess: () => qc.invalidateQueries({ queryKey: ["members"] }) });
  const removeMember = useMutation({ mutationFn: async (id: string) => api.delete(`/api/v1/members/${id}`), onSuccess: () => qc.invalidateQueries({ queryKey: ["members"] }) });

  function Body({ id }: { id: string }) {
    if (id === "profile") {
      return (
        <form onSubmit={profileForm.handleSubmit((v) => updateProfile.mutate(v))} className="max-w-md space-y-3">
          <div className="space-y-2"><Label>{t("core.field.fullName", "Full name")}</Label><Input {...profileForm.register("full_name")} className="bg-muted border-border" /></div>
          <Button type="submit" disabled={updateProfile.isPending}>{t("core.settings.profile.save", "Save profile")}</Button>
        </form>
      );
    }
    if (id === "organization") {
      return (
        <form onSubmit={orgForm.handleSubmit((v) => saveOrg.mutate(v))} className="grid gap-3 md:grid-cols-2">
          <div className="space-y-2"><Label>{t("core.settings.organization.companyName", "Company name")}</Label><Input {...orgForm.register("company_name")} placeholder="Acme Holdings" className="bg-muted border-border" /></div>
          <div className="space-y-2"><Label>{t("core.settings.organization.website", "Website")}</Label><Input {...orgForm.register("website")} placeholder="https://acme.com" className="bg-muted border-border" /></div>
          <div className="space-y-2"><Label>{t("core.settings.organization.country", "Country")}</Label><Input {...orgForm.register("country")} placeholder="Costa Rica" className="bg-muted border-border" /></div>
          <div className="space-y-2"><Label>{t("core.settings.organization.currency", "Currency")}</Label><Input {...orgForm.register("currency")} placeholder="USD" className="bg-muted border-border" /></div>
          <div className="space-y-2"><Label>{t("core.settings.organization.timezone", "Timezone")}</Label><Input {...orgForm.register("timezone")} placeholder="America/Costa_Rica" className="bg-muted border-border" /></div>
          <div className="space-y-2"><Label>{t("core.settings.organization.incoterm", "Default incoterm")}</Label><Input {...orgForm.register("default_incoterm")} placeholder="FOB" className="bg-muted border-border" /></div>
          <div className="space-y-2"><Label>{t("core.settings.organization.notificationEmail", "Notification email")}</Label><Input {...orgForm.register("notification_email")} placeholder="ops@acme.com" className="bg-muted border-border" /></div>
          <div className="md:col-span-2"><Label>{t("core.settings.organization.notes", "Procurement notes")}</Label><Input {...orgForm.register("procurement_notes")} placeholder={t("core.settings.organization.notesPlaceholder", "Preferred payment terms, supplier rules...")} className="bg-muted border-border" /></div>
          <div className="md:col-span-2"><Button type="submit" disabled={saveOrg.isPending}>{t("core.settings.organization.save", "Save company")}</Button></div>
        </form>
      );
    }
    if (id === "team") {
      return (
        <div className="space-y-6">
          <form onSubmit={inviteForm.handleSubmit((v) => invite.mutate(v))} className="grid max-w-xl gap-3 md:grid-cols-2">
            <div className="space-y-2"><Label>{t("core.field.email", "Email")}</Label><Input {...inviteForm.register("email")} className="bg-muted border-border" /></div>
            <div className="space-y-2"><Label>{t("core.settings.team.role", "Role")}</Label><Input {...inviteForm.register("role")} className="bg-muted border-border" /></div>
            <div className="md:col-span-2"><Button type="submit" disabled={invite.isPending}>{t("core.settings.team.invite", "Invite member")}</Button></div>
          </form>
          <div className="text-xs text-muted-foreground">{inviteList.map((i: { id: string; email: string; status: string }) => <div key={i.id}>{i.email} · {i.status}</div>)}</div>
          <div>
            {memberList.map((m: { user_id: string; email?: string | null; role: string }) => (
              <div key={m.user_id} className="flex items-center justify-between border-b border-border py-2 text-sm">
                <span>{m.email || m.user_id}</span>
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground">{m.role}</span>
                  <Button size="sm" variant="secondary" onClick={() => updateRole.mutate({ id: m.user_id, role: "viewer" })}>{t("core.settings.team.viewer", "View only")}</Button>
                  <Button size="sm" variant="secondary" onClick={() => updateRole.mutate({ id: m.user_id, role: "member" })}>{t("core.settings.team.member", "Member")}</Button>
                  <Button size="sm" variant="destructive" onClick={() => removeMember.mutate(m.user_id)}>{t("core.settings.team.remove", "Remove")}</Button>
                </div>
              </div>
            ))}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); const t = (e.currentTarget.elements.namedItem("token") as HTMLInputElement)?.value; if (t) acceptInvite.mutate(t); }} className="flex max-w-md gap-2">
            <Input name="token" placeholder={t("core.settings.team.inviteCode", "Invitation code")} className="bg-muted border-border" />
            <Button type="submit">{t("core.settings.team.accept", "Accept")}</Button>
          </form>
        </div>
      );
    }
    if (id === "language") {
      return (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">{t("core.settings.language.description", "Choose your language. Changes apply immediately.")}</p>
          <div className="flex gap-2">
            {LANGUAGES.map(({ code, short, label }) => (
              <Button key={code} type="button" variant={lang === code ? "default" : "secondary"} aria-label={label} className={cn(lang === code && "ring-2 ring-foreground/20")} onClick={() => setLang(code)}>
                {short}
              </Button>
            ))}
          </div>
        </div>
      );
    }
    return (
      <form onSubmit={policyForm.handleSubmit((v) => savePolicy.mutate(v))} className="grid max-w-2xl gap-3 md:grid-cols-2">
        <div className="space-y-2"><Label>{t("core.settings.finance.monthlyBudget", "Monthly budget (USD)")}</Label><Input type="number" {...policyForm.register("monthly_budget_usd", { valueAsNumber: true })} className="bg-muted border-border" /></div>
        <div className="space-y-2"><Label>{t("core.settings.finance.dailyLimit", "Daily limit (USD)")}</Label><Input type="number" {...policyForm.register("daily_limit_usd", { valueAsNumber: true })} className="bg-muted border-border" /></div>
        <div className="space-y-2"><Label>{t("core.settings.finance.maxTransaction", "Maximum per payment (USD)")}</Label><Input type="number" {...policyForm.register("max_transaction_usd", { valueAsNumber: true })} className="bg-muted border-border" /></div>
        <div className="space-y-2"><Label>{t("core.settings.finance.approvalThreshold", "Amount requiring approval (USD)")}</Label><Input type="number" {...policyForm.register("approval_threshold_usd", { valueAsNumber: true })} className="bg-muted border-border" /></div>
        <div className="md:col-span-2"><Button type="submit" disabled={savePolicy.isPending}>{t("core.settings.finance.save", "Save policy")}</Button></div>
      </form>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-3xl font-semibold leading-tight tracking-tight">{t("core.settings.title", "Settings")}</h1>
        <p className="text-muted-foreground">{t("core.settings.subtitle", "Your workspace, team, security and preferences.")}</p>
      </div>
      <div className="space-y-3">
        {sections.map((s) => {
          const Icon = s.icon;
          const isOpen = open === s.id;
          return (
            <Card key={s.id} className="bg-card border-border">
              <button type="button" onClick={() => setOpen(isOpen ? "" : s.id)} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg border border-border p-2 text-muted-foreground"><Icon size={16} /></div>
                  <div>
                    <div className="text-sm font-medium">{s.title}</div>
                    <div className="text-xs text-muted-foreground">{s.description}</div>
                  </div>
                </div>
                <ChevronDown size={16} className={cn("text-muted-foreground transition", isOpen && "rotate-180")} />
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.22, ease: "easeOut" }} className="overflow-hidden">
                    <CardContent className="border-t border-border pt-5"><Body id={s.id} /></CardContent>
                  </motion.div>
                )}
              </AnimatePresence>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
