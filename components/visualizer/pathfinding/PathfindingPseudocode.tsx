"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/components/navbar/utils";

type Props = {
  algorithmKey: string;
  activeLine?: string;
};

function mapStepToPseudocodeLine(algorithmKey: string, step?: string) {
  if (!step) return undefined;

  // step is already stripped ("dequeue", "visit", ...)
  switch (algorithmKey) {
    case "bfs": {
      // Map runtime step names → pseudocode ids
      const m: Record<string, string> = {
        init: "init",
        dequeue: "loop",
        expand: "neighbors",
        enqueue: "enqueue",
        // Optional: pick which pseudocode line you want to highlight for these
        visit: "loop",
        found: "done",
        setPath: "done",
        noPath: "done",
        done: "done",
      };
      return m[step];
    }
    case "dfs": {
      const m: Record<string, string> = {
        init: "init",
        pop: "loop",
        expand: "neighbors",
        mark: "mark",
        push: "push",
        visit: "loop",
        found: "done",
        setPath: "done",
        noPath: "done",
        done: "done",
      };
      return m[step];
    }
    case "dijkstra": {
      const m: Record<string, string> = {
        init: "init",
        extractMin: "extract", // v ← extract_min(pq)
        expand: "neighbors", // for each neighbor u of v
        frontierAdd: "relax", // close enough: discovered/update neighbor
        relax: "relax",
        visit: "extract", // still part of processing extracted node
        found: "done",
        setPath: "done",
        noPath: "done",
        done: "done",
        // we'll handle loop separately (see below)
      };
      return m[step];
    }
    case "astar": {
      const m: Record<string, string> = {
        init: "init",
        loop: "loop",
        extractMin: "extract",
        expand: "neighbors",
        frontierAdd: "relax",
        relax: "relax",
        visit: "extract",
        found: "done",
        setPath: "done",
        noPath: "done",
        done: "done",
      };
      return m[step];
    }

    default:
      return undefined;
  }
}

function toMessageKey(lineId: string) {
  // next-intl keys can't contain "."
  return lineId.replaceAll(".", "_");
}

function stripPrefix(line?: string) {
  if (!line) return undefined;
  return line.includes(".") ? line.split(".").pop() : line;
}

/**
 * Mirrors SortingPseudocode but reads from:
 * pathfinding.algorithms.${algorithmKey}.pseudocode
 */
export function PathfindingPseudocode({ algorithmKey, activeLine }: Props) {
  const t = useTranslations(`pathfinding.algorithms.${algorithmKey}`);

  let order: string[] | undefined;
  try {
    order = t.raw("pseudocode.order") as unknown as string[];
  } catch {
    order = undefined;
  }

  const lineIds = order ?? [];
  const stepId = stripPrefix(activeLine);

  // If the active step isn't a pseudocode id, map it.
  const activePseudoId =
    (stepId && lineIds.includes(stepId)
      ? stepId
      : mapStepToPseudocodeLine(algorithmKey, stepId)) ?? stepId;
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
        <div className="rounded-lg bg-slate-900/5 dark:bg-slate-800/40 p-3 mt-3">
          <div
            className={cn(
              "overflow-x-auto scrollbar-none", // or scrollbar-pretty
              "max-w-full",
            )}
          >
            <code className="block text-sm font-mono text-slate-800 dark:text-slate-200 leading-6">
              {lines.map((line) => (
                <div
                  key={line.id}
                  className={cn(
                    "whitespace-pre rounded-md px-2",
                    "min-w-max", // important: content defines width so it can overflow/scroll
                    line.id === activePseudoId &&
                      "bg-amber-300/40 dark:bg-amber-400/20 ring-1 ring-amber-400/40",
                  )}
                >
                  {line.text}
                </div>
              ))}
            </code>
          </div>
        </div>
      </div>
    </div>
  );
}
