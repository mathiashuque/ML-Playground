/* eslint-disable react-hooks/static-components */
"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/components/navbar/utils";
import {
  Clock,
  HardDrive,
  Network,
  ThumbsUp,
  ThumbsDown,
  Target,
  ArrowLeftRight,
  ShieldCheck,
  ShieldX,
} from "lucide-react";

export function GraphAlgorithmInfo({ algorithmKey }: { algorithmKey: string }) {
  const t = useTranslations("graphs.algorithms");
  const ti = useTranslations("graphs.info");

  const details = t.raw(`${algorithmKey}.details`) as {
    whenToUse?: string[];
    pros?: string[];
    cons?: string[];
    complexity?: {
      time?: { best?: string; average?: string; worst?: string };
      space?: string;

      weighted?: boolean; // uses edge weights (or requires them)
      directed?: boolean; // works on directed graphs
      negativeWeights?: boolean; // supports negative weights
      optimal?: boolean; // guarantees optimal result (when applicable)
      stable?: boolean; // preserves relative order / deterministic (if you choose to define it)
    };
  };

  const c = details?.complexity;

  const Chip = ({
    icon: Icon,
    label,
    value,
    tone = "neutral",
  }: {
    icon: React.ElementType;
    label: string;
    value?: string;
    tone?: "neutral" | "good" | "bad";
  }) => {
    if (value == null) return null;

    const tones = {
      neutral: "bg-muted/50 text-muted-foreground border-border/60",
      good: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20",
      bad: "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/20",
    } as const;

    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-mono",
          tones[tone],
        )}
      >
        <Icon className="h-3 w-3" />
        <span className="opacity-70">{label}:</span>
        <span className="text-foreground">{value}</span>
      </span>
    );
  };

  const Metric = ({ label, value }: { label: string; value?: string }) => (
    <div className="rounded-lg border border-border/60 bg-muted/30 px-2.5 py-1.5">
      <div className="text-[9px] font-mono uppercase tracking-wide text-muted-foreground">
        {label}
      </div>
      <div className="font-mono text-xs text-foreground">{value ?? "—"}</div>
    </div>
  );

  const yes = ti("yes");
  const no = ti("no");

  const weightedVal = c?.weighted == null ? undefined : c.weighted ? yes : no;
  const directedVal = c?.directed == null ? undefined : c.directed ? yes : no;
  const negVal =
    c?.negativeWeights == null ? undefined : c.negativeWeights ? yes : no;
  const optimalVal = c?.optimal == null ? undefined : c.optimal ? yes : no;

  return (
    <div className="rounded-xl border border-border bg-surface p-3 space-y-3">
      {/* Top row */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-base font-mono font-semibold text-foreground truncate">
            {t(`${algorithmKey}.title`)}
          </div>
          <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
            {t(`${algorithmKey}.summary`)}
          </p>
        </div>

        {/* Capability chips */}
        <div className="flex flex-col items-end gap-1">
          <Chip
            icon={Target}
            label={ti("optimal")}
            value={optimalVal}
            tone={c?.optimal ? "good" : "neutral"}
          />
          <Chip
            icon={Network}
            label={ti("weighted")}
            value={weightedVal}
            tone={c?.weighted ? "good" : "neutral"}
          />
          <Chip
            icon={ArrowLeftRight}
            label={ti("directed")}
            value={directedVal}
            tone={c?.directed ? "good" : "neutral"}
          />
          <Chip
            icon={c?.negativeWeights ? ShieldCheck : ShieldX}
            label={ti("negativeWeights")}
            value={negVal}
            tone={c?.negativeWeights ? "good" : "neutral"}
          />
        </div>
      </div>

      {/* Complexity row */}
      <div className="flex items-center gap-2 text-[10px] font-mono text-muted-foreground">
        <Clock className="h-3.5 w-3.5" />
        <span>{ti("complexity")}</span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        <Metric label={ti("timeBest")} value={c?.time?.best} />
        <Metric label={ti("timeAvg")} value={c?.time?.average} />
        <Metric label={ti("timeWorst")} value={c?.time?.worst} />

        <div className="rounded-lg border border-border/60 bg-muted/30 px-2.5 py-1.5 flex items-center justify-between">
          <div>
            <div className="text-[9px] font-mono uppercase tracking-wide text-muted-foreground">
              {ti("space")}
            </div>
            <div className="font-mono text-xs text-foreground">
              {c?.space ?? "—"}
            </div>
          </div>
          <HardDrive className="h-3.5 w-3.5 text-muted-foreground" />
        </div>
      </div>

      {/* Notes (single compact row) */}
      {(details?.whenToUse?.[0] ||
        details?.pros?.[0] ||
        details?.cons?.[0]) && (
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
          {details?.whenToUse?.[0] && (
            <span>
              <span className="font-mono opacity-70">{ti("whenToUse")}:</span>{" "}
              <span className="text-foreground/90">{details.whenToUse[0]}</span>
            </span>
          )}

          {details?.pros?.[0] && (
            <span className="inline-flex items-center gap-1">
              <ThumbsUp className="h-3 w-3 text-emerald-500" />
              <span className="text-foreground/90">{details.pros[0]}</span>
            </span>
          )}

          {details?.cons?.[0] && (
            <span className="inline-flex items-center gap-1">
              <ThumbsDown className="h-3 w-3 text-rose-500" />
              <span className="text-foreground/90">{details.cons[0]}</span>
            </span>
          )}
        </div>
      )}
    </div>
  );
}