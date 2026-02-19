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
    <div className="rounded-2xl border border-border bg-surface p-6 space-y-3">
      {/* Title + summary (no max-w cap) */}
      <div>
        <div className="text-2xl font-mono text-slate-900 dark:text-slate-100">
          {t(`${algorithmKey}.title`)}
        </div>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          {t(`${algorithmKey}.summary`)}
        </p>
      </div>

      {/* One compact row that actually fills width */}
      <div className="text-xs font-mono text-slate-600 dark:text-slate-400 flex flex-wrap gap-x-4 gap-y-2">
        <span>
          {ti("timeBest")}:{" "}
          <span className="text-slate-900 dark:text-slate-100">{c?.time?.best ?? "—"}</span>
        </span>
        <span>
          {ti("timeAvg")}:{" "}
          <span className="text-slate-900 dark:text-slate-100">{c?.time?.average ?? "—"}</span>
        </span>
        <span>
          {ti("timeWorst")}:{" "}
          <span className="text-slate-900 dark:text-slate-100">{c?.time?.worst ?? "—"}</span>
        </span>
        <span>
          {ti("space")}:{" "}
          <span className="text-slate-900 dark:text-slate-100">{c?.space ?? "—"}</span>
        </span>
      </div>

      {/* Optional: single-line notes (also uses width) */}
      {(details?.whenToUse?.[0] || details?.pros?.[0] || details?.cons?.[0]) && (
        <div className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed flex flex-wrap gap-x-4 gap-y-1">
          {details?.whenToUse?.[0] && (
            <span>
              <span className="font-mono text-[11px] text-slate-500">{ti("whenToUse")}:</span>{" "}
              <span className="text-slate-700 dark:text-slate-300">{details.whenToUse[0]}</span>
            </span>
          )}
          {details?.pros?.[0] && (
            <span>
              <span className="font-mono text-[11px] text-slate-500">{ti("pros")}:</span>{" "}
              <span className="text-slate-700 dark:text-slate-300">{details.pros[0]}</span>
            </span>
          )}
          {details?.cons?.[0] && (
            <span>
              <span className="font-mono text-[11px] text-slate-500">{ti("cons")}:</span>{" "}
              <span className="text-slate-700 dark:text-slate-300">{details.cons[0]}</span>
            </span>
          )}
        </div>
      )}
    </div>
  );
}
