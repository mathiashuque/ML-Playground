"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/components/navbar/utils";

export function SortingAlgorithmInfo({ algorithmKey }: { algorithmKey: string }) {
  const t = useTranslations("sorting");
  const ti = useTranslations("sorting.info");

  const details = t.raw(`${algorithmKey}.details`) as {
    whenToUse?: string[];
    pros?: string[];
    cons?: string[];
    complexity?: {
      time?: { best?: string; average?: string; worst?: string };
      space?: string;
      stable?: string;
      inPlace?: string;
    };
  };

  const c = details?.complexity;

  return (
    <div className="rounded-2xl border border-border bg-surface p-4 space-y-2">
      {/* Title + summary */}
      <div>
        <div className="text-xl font-mono text-slate-900 dark:text-slate-100">
          {t(`${algorithmKey}.title`)}
        </div>

        <p
          className={cn(
            "mt-1 text-sm text-slate-600 dark:text-slate-400 leading-snug",
            "line-clamp-2", // reduce to 1 if you want even shorter
          )}
        >
          {t(`${algorithmKey}.summary`)}
        </p>
      </div>

      {/* Complexity row */}
      <div className="text-xs font-mono text-slate-600 dark:text-slate-400 flex flex-wrap gap-x-4 gap-y-1">
        <span>
          {ti("timeBest")}:{" "}
          <span className="text-slate-900 dark:text-slate-100">
            {c?.time?.best ?? "—"}
          </span>
        </span>
        <span>
          {ti("timeAvg")}:{" "}
          <span className="text-slate-900 dark:text-slate-100">
            {c?.time?.average ?? "—"}
          </span>
        </span>
        <span>
          {ti("timeWorst")}:{" "}
          <span className="text-slate-900 dark:text-slate-100">
            {c?.time?.worst ?? "—"}
          </span>
        </span>
        <span>
          {ti("space")}:{" "}
          <span className="text-slate-900 dark:text-slate-100">
            {c?.space ?? "—"}
          </span>
        </span>
      </div>

      {/* Notes row (optional) */}
      {(details?.whenToUse?.[0] || details?.pros?.[0] || details?.cons?.[0]) && (
        <div className="text-xs text-slate-600 dark:text-slate-400 leading-snug flex flex-wrap gap-x-4 gap-y-1">
          {details?.whenToUse?.[0] && (
            <span>
              <span className="font-mono text-[11px] text-slate-500">
                {ti("whenToUse")}:
              </span>{" "}
              <span className="text-slate-700 dark:text-slate-300">
                {details.whenToUse[0]}
              </span>
            </span>
          )}
          {details?.pros?.[0] && (
            <span>
              <span className="font-mono text-[11px] text-slate-500">
                {ti("pros")}:
              </span>{" "}
              <span className="text-slate-700 dark:text-slate-300">
                {details.pros[0]}
              </span>
            </span>
          )}
          {details?.cons?.[0] && (
            <span>
              <span className="font-mono text-[11px] text-slate-500">
                {ti("cons")}:
              </span>{" "}
              <span className="text-slate-700 dark:text-slate-300">
                {details.cons[0]}
              </span>
            </span>
          )}
        </div>
      )}
    </div>
  );
}