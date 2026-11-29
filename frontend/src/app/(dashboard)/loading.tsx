"use client";
import { Sk, SkeletonRows } from "@/components/ui-kit";
import { useLang } from "@/components/providers/language-provider";

/** Shown while a dashboard screen is loading. */
export default function Loading() {
  const { t } = useLang();
  return (
    <div className="space-y-6" role="status" aria-label={t("shell.common.loading", "Loading")}>
      <div className="space-y-2">
        <Sk className="h-9 w-56" />
        <Sk className="h-4 w-80 max-w-full" />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="liquid-glass space-y-4 rounded-2xl p-5">
            <Sk className="h-3 w-20" />
            <Sk className="h-10 w-16" />
          </div>
        ))}
      </div>
      <SkeletonRows n={4} />
    </div>
  );
}
