"use client";

import { useTranslations } from "next-intl";
import type { SortMetrics } from "@/lib/sorting/types";

export function SortingStats({ metrics }: { metrics: SortMetrics }) {
  const t = useTranslations("sorting.stats");

  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <div className="text-sm font-mono text-slate-700 dark:text-slate-200">
        {t("title")}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3 text-xs font-mono text-slate-600 dark:text-slate-400">
        <div>{t("comparisons")}: {metrics.comparisons}</div>
        <div>{t("swaps")}: {metrics.swaps}</div>
        <div>{t("writes")}: {metrics.writes}</div>
        <div>{t("steps")}: {metrics.steps}</div>
      </div>
    </div>
  );
}
