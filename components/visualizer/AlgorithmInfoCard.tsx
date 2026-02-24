/* eslint-disable react-hooks/static-components */
"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/components/navbar/utils";
import { Clock, HardDrive } from "lucide-react";

type ChipTone = "neutral" | "good" | "bad";

type DetailsBase = {
  whenToUse?: string[];
  pros?: string[];
  cons?: string[];
  complexity?: {
    time?: { best?: string; average?: string; worst?: string };
    space?: string;
    // other keys are category-specific
    [key: string]: unknown;
  };
};

type CapabilityChip = {
  /** icon component from lucide-react */
  icon: React.ElementType;
  /** label translation key inside `${infoNamespace}` */
  labelKey: string;
  /**
   * Extract boolean-ish value from complexity.
   * Return true/false for yes/no or undefined to hide.
   */
  get?: (
    c: NonNullable<DetailsBase["complexity"]> | undefined,
  ) => boolean | undefined;

  /**
   * Optional custom value renderer (e.g. yes/no text, or something else).
   * If omitted, defaults to yes/no based on `get`.
   */
  renderValue?: (args: {
    c: NonNullable<DetailsBase["complexity"]> | undefined;
    yes: string;
    no: string;
  }) => string | undefined;

  /** Optional tone rule */
  tone?: (value: boolean) => ChipTone;

  /** Optional: dynamically change icon based on computed boolean */
  iconForValue?: (value: boolean) => React.ElementType;
};

function Metric({ label, value }: { label: string; value?: string }) {
  return (
    <div className="rounded-lg border border-border/50 bg-panel-muted px-2.5 py-1.5">
      <div className="text-[9px] font-mono uppercase tracking-wide text-slate-500 dark:text-slate-400">
        {label}
      </div>
      <div className="font-mono text-xs text-slate-900 dark:text-slate-100">
        {value ?? "—"}
      </div>
    </div>
  );
}

function Chip({
  icon: Icon,
  label,
  value,
  tone = "neutral",
}: {
  icon: React.ElementType;
  label: string;
  value?: string;
  tone?: ChipTone;
}) {
  if (value == null) return null;

  const tones = {
    neutral:
      "bg-panel-muted text-slate-600 dark:text-slate-400 border-border/60",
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
}

function toBoolish(v: unknown): boolean | undefined {
  if (v == null) return undefined;
  if (typeof v === "boolean") return v;
  if (typeof v === "string") {
    // tolerate "true"/"false" or "yes"/"no" if your JSON ever does that
    const s = v.trim().toLowerCase();
    if (s === "true" || s === "yes") return true;
    if (s === "false" || s === "no") return false;
  }
  return undefined;
}

export function AlgorithmInfoCard({
  algorithmKey,
  algoNamespace, // e.g. "sorting.algorithms"
  infoNamespace, // e.g. "sorting.info"
  capabilities = [],
}: {
  algorithmKey: string;
  algoNamespace: string;
  infoNamespace: string;
  capabilities?: CapabilityChip[];
}) {
  const t = useTranslations(algoNamespace);
  const ti = useTranslations(infoNamespace);

  const details = t.raw(`${algorithmKey}.details`) as DetailsBase;
  const c = details?.complexity;

  const yes = ti("yes");
  const no = ti("no");

  return (
    <div className={cn("panel p-3 space-y-3")}>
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

        {capabilities.length > 0 && (
          <div className="flex flex-col items-end gap-1">
            {capabilities.map((cap) => {
              const raw = cap.get?.(c);
              const valueBool = toBoolish(raw);
              if (valueBool == null && !cap.renderValue) return null;

              const valueText =
                cap.renderValue?.({ c: c, yes, no }) ?? (valueBool ? yes : no);

              const icon = cap.iconForValue
                ? cap.iconForValue(!!valueBool)
                : cap.icon;
              const tone =
                valueBool == null
                  ? "neutral"
                  : (cap.tone?.(valueBool) ?? (valueBool ? "good" : "neutral"));

              return (
                <Chip
                  key={cap.labelKey}
                  icon={icon}
                  label={ti(cap.labelKey)}
                  value={valueText}
                  tone={tone}
                />
              );
            })}
          </div>
        )}
      </div>
      {/* Complexity row */}
      <div className="flex items-center gap-2 text-[10px] font-mono text-muted-foreground">
        <Clock className="h-3.5 w-3.5" />
        <span>{ti("complexity")}</span>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        <Metric
          label={ti("timeBest")}
          value={c?.time?.best as string | undefined}
        />
        <Metric
          label={ti("timeAvg")}
          value={c?.time?.average as string | undefined}
        />
        <Metric
          label={ti("timeWorst")}
          value={c?.time?.worst as string | undefined}
        />

        <div className="rounded-lg border border-border/50 bg-panel-muted px-2.5 py-1.5 flex items-center justify-between">
          <div>
            <div className="text-[9px] font-mono uppercase tracking-wide text-muted-foreground">
              {ti("space")}
            </div>
            <div className="font-mono text-xs text-foreground">
              {(c?.space as string | undefined) ?? "—"}
            </div>
          </div>
          <HardDrive className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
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
              {/* you can keep thumbs icons in wrappers if you prefer, but sharing is fine */}
              <span className="text-foreground/90">{details.pros[0]}</span>
            </span>
          )}

          {details?.cons?.[0] && (
            <span className="inline-flex items-center gap-1">
              <span className="text-foreground/90">{details.cons[0]}</span>
            </span>
          )}
        </div>
      )}
    </div>
  );
}
