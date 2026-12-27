"use client";

import * as React from "react";
import { useTranslator } from "@/i18n/translator-context";
import { cn } from "@/lib/cn";

type PseudocodePanelProps = {
  /** Full message path, e.g. `sorting.algorithms.${algorithmKey}` */
  basePath: string;

  /** Runtime active line/step; can be "init" or "algo.init" etc */
  activeLine?: string;

  /**
   * Optional mapper: when runtime step ids don't match pseudocode ids,
   * map them (e.g. pathfinding bfs/dfs/dijkstra/astar).
   */
  mapStepToLineId?: (stepId?: string) => string | undefined;

  /** Optional: override for a different strip behavior */
  stripPrefix?: (line?: string) => string | undefined;
};

function defaultStripPrefix(line?: string) {
  if (!line) return undefined;
  return line.includes(".") ? line.split(".").pop() : line;
}

function toMessageKey(lineId: string) {
  // Message keys can't contain "."
  return lineId.replaceAll(".", "_");
}

export function PseudocodePanel({
  basePath,
  activeLine,
  mapStepToLineId,
  stripPrefix = defaultStripPrefix,
}: PseudocodePanelProps) {
  const t = useTranslator(basePath);

  let order: string[] | undefined;
  try {
    order = t.raw("pseudocode.order") as unknown as string[];
  } catch {
    order = undefined;
  }

  const lineIds = order ?? [];
  const stepId = stripPrefix(activeLine);

  const activeId =
    (stepId && lineIds.includes(stepId) ? stepId : mapStepToLineId?.(stepId)) ??
    stepId;

  const lines =
    lineIds.length > 0
      ? lineIds.map((id) => ({
          id,
          text: t(`pseudocode.lines.${toMessageKey(id)}`),
        }))
      : [{ id: "none", text: t("pseudocode.empty") }];

  return (
    <div className={cn("border border-border bg-surface p-4 flex flex-col w-full h-full")}>
      <div className="text-lg font-mono text-foreground">
        {t("pseudocode.title")}
      </div>

      <div className="mt-3 border border-border/50 bg-background p-3">
        <div className="overflow-x-auto max-w-full">
          <pre className="text-sm font-mono text-foreground leading-6">
            {lines.map((line) => {
              const active = line.id === activeId;
              return (
                <div
                  key={line.id}
                  data-testid="pseudocode-line"
                  aria-current={active ? "step" : undefined}
                  className={cn(
                    "whitespace-pre px-2 min-w-max",
                    active && "bg-accent/15 border-l-2 border-accent"
                  )}
                >
                  {line.text}
                </div>
              );
            })}
          </pre>
        </div>
      </div>
    </div>
  );
}
