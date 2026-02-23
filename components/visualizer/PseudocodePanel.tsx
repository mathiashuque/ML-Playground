"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/components/navbar/utils";

type PseudocodePanelProps = {
  /** Full next-intl base path, e.g. `sorting.algorithms.${algorithmKey}` */
  basePath: string;

  /** Runtime active line/step; can be "init" or "algo.init" etc */
  activeLine?: string;

  /**
   * Optional mapper: when runtime step ids don't match pseudocode ids,
   * map them (e.g. pathfinding bfs/dfs/dijkstra/astar).
   */
  mapStepToLineId?: (stepId?: string) => string | undefined;

  /** Optional: override if you ever need a different strip behavior */
  stripPrefix?: (line?: string) => string | undefined;
};

function defaultStripPrefix(line?: string) {
  if (!line) return undefined;
  return line.includes(".") ? line.split(".").pop() : line;
}

function toMessageKey(lineId: string) {
  // next-intl keys can't contain "."
  return lineId.replaceAll(".", "_");
}

export function PseudocodePanel({
  basePath,
  activeLine,
  mapStepToLineId,
  stripPrefix = defaultStripPrefix,
}: PseudocodePanelProps) {
  const t = useTranslations(basePath);

  let order: string[] | undefined;
  try {
    order = t.raw("pseudocode.order") as unknown as string[];
  } catch {
    order = undefined;
  }

  const lineIds = order ?? [];
  const stepId = stripPrefix(activeLine);

  // If stepId is a real line id, use it; otherwise try mapping.
  const activeId =
    (stepId && lineIds.includes(stepId)
      ? stepId
      : mapStepToLineId?.(stepId)) ?? stepId;

  const lines =
    lineIds.length > 0
      ? lineIds.map((id) => ({
          id,
          text: t(`pseudocode.lines.${toMessageKey(id)}`),
        }))
      : [{ id: "none", text: t("pseudocode.empty") }];

  return (
    <div className="rounded-2xl border border-border bg-surface p-4 flex flex-col w-full h-full">
      <div className="text-lg font-mono text-slate-900 dark:text-slate-100">
        {t("pseudocode.title")}
      </div>

      <div className="rounded-lg bg-slate-900/5 dark:bg-slate-800/40 p-3 mt-3">
        <div className={cn("overflow-x-auto max-w-full")}>
          <pre className="text-sm font-mono text-slate-800 dark:text-slate-200 leading-6">
            {lines.map((line) => (
              <div
                key={line.id}
                className={cn(
                  "whitespace-pre rounded-md px-2",
                  "min-w-max",
                  line.id === activeId &&
                    "bg-amber-300/40 dark:bg-amber-400/20 ring-1 ring-amber-400/40",
                )}
              >
                {line.text}
              </div>
            ))}
          </pre>
        </div>
      </div>
    </div>
  );
}