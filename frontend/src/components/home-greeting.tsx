"use client";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Loader, ShieldCheck } from "lucide-react";
import { api } from "@/lib/api";
import { useMe } from "@/hooks/use-me";
import { useGreeting } from "@/lib/greeting";
import { usePendingApprovals } from "@/components/section-tabs";
import { useLang } from "@/components/providers/language-provider";
import { Sk } from "@/components/ui-kit";

/** Personal welcome: name, time of day, phrase of the day and what needs attention. */
export default function HomeGreeting() {
  const reduce = useReducedMotion();
  const { t } = useLang();
  const { firstName, isLoading } = useMe();
  const { greeting, phrase } = useGreeting(firstName, t);
  const pending = usePendingApprovals();
  const { data: tasks } = useQuery({ queryKey: ["tasks"], queryFn: async () => (await api.get("/api/v1/tasks")).data });
  const running = Array.isArray(tasks) ? tasks.filter((t: { status: string }) => ["running", "pending", "queued"].includes(t.status)).length : 0;

  const fade = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 14 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] as const },
  });

  return (
    <div className="flex flex-col items-center">
      {isLoading ? (
        <Sk className="h-11 w-80 max-w-full" />
      ) : (
        <motion.h1 className="text-3xl font-semibold tracking-tight md:text-5xl" {...fade(0)}>
          {greeting}
        </motion.h1>
      )}
      <motion.p className="mx-auto mt-3 max-w-xl text-lg text-muted-foreground" {...fade(0.1)}>
        {phrase}
      </motion.p>

      {(pending > 0 || running > 0) && (
        <motion.div className="mt-5 flex flex-wrap justify-center gap-2" {...fade(0.2)}>
          {pending > 0 && (
            <Link href="/approvals" className="liquid-glass group flex items-center gap-2 rounded-full px-4 py-2 text-sm transition-transform hover:-translate-y-0.5">
              <ShieldCheck className="h-4 w-4" />
              {pending === 1 ? t("shell.home.approvalOne", "1 decision is waiting for your approval") : t("shell.home.approvalMany", "{n} decisions are waiting for your approval").replace("{n}", String(pending))}
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </Link>
          )}
          {running > 0 && (
            <Link href="/tasks" className="liquid-glass group flex items-center gap-2 rounded-full px-4 py-2 text-sm transition-transform hover:-translate-y-0.5">
              <Loader className="h-4 w-4 animate-spin" />
              {running === 1 ? t("shell.home.runningOne", "MAKO is working on 1 task") : t("shell.home.runningMany", "MAKO is working on {n} tasks").replace("{n}", String(running))}
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </Link>
          )}
        </motion.div>
      )}

      <motion.p className="mt-6 text-sm text-muted-foreground" {...fade(0.3)}>
        {t("shell.home.whatDoYouNeed", "What do you need to sort out today?")}
      </motion.p>
    </div>
  );
}
