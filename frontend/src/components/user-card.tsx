"use client";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { LogOut } from "lucide-react";
import { clearToken } from "@/lib/api";
import { useMe } from "@/hooks/use-me";
import { Sk } from "@/components/ui-kit";
import { useLang } from "@/components/providers/language-provider";
import { cn } from "@/lib/utils";

function initials(name: string, email: string) {
  const src = name || email;
  return src
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

/** Who is signed in, with a sign-out button. */
export default function UserCard({ collapsed }: { collapsed: boolean }) {
  console.log("UserCard mounted, collapsed:", collapsed);
  const router = useRouter();
  const qc = useQueryClient();
  const { t } = useLang();
  const { name, email, isLoading } = useMe();
  const showSkeleton = isLoading && !name && !email;

  function logout() {
    clearToken();
    qc.clear();
    router.replace("/");
  }

  const avatar = (
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-foreground text-xs font-semibold text-background">
      {isLoading ? "" : initials(name, email) || "?"}
    </span>
  );

  if (collapsed) {
    return (
      <button type="button" onClick={logout} title={t("shell.user.signOut", "Sign out")} aria-label={t("shell.user.signOut", "Sign out")} className="mx-auto flex flex-col items-center gap-2">
        {avatar}
        <LogOut size={14} className="text-muted-foreground" />
      </button>
    );
  }

  return (
    <div className="liquid-glass flex items-center gap-3 rounded-2xl p-2.5">
      {avatar}
      <div className="min-w-0 flex-1 leading-tight">
        {showSkeleton ? (
          <div className="space-y-1.5">
            <Sk className="h-3.5 w-24" />
            <Sk className="h-3 w-32" />
          </div>
        ) : (
          <>
            <p className="truncate text-sm font-medium">{name || t("shell.user.myAccount", "My account")}</p>
            <p className="truncate text-[11px] text-muted-foreground">{email}</p>
          </>
        )}
      </div>
      <button
        type="button"
        onClick={logout}
        title={t("shell.user.signOut", "Sign out")}
        aria-label={t("shell.user.signOut", "Sign out")}
        className={cn("rounded-lg p-2 text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground")}
      >
        <LogOut size={15} />
      </button>
    </div>
  );
}
