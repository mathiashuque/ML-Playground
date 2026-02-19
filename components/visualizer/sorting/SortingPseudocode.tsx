"use client";

import { cn } from "@/components/navbar/utils";

type Props = {
  algorithmKey: string;
  activeLine?: string;
  array: number[];
  compare?: [number, number];
  swap?: [number, number];
};

const PSEUDOCODE: Record<
  string,
  { title: string; lines: { id: string; text: string }[] }
> = {
  bubble: {
    title: "Pseudocode",
    lines: [
      { id: "bubble.outer", text: "for i from 0 to n-1" },
      { id: "bubble.inner", text: "  for j from 0 to n-i-2" },
      { id: "bubble.compare", text: "    if arr[j] > arr[j+1]" },
      { id: "bubble.swap", text: "      swap arr[j], arr[j+1]" },
    ],
  },
};

function getDescription({
  activeLine,
  array,
  compare,
  swap,
}: {
  activeLine?: string;
  array: number[];
  compare?: [number, number];
  swap?: [number, number];
}) {
  // ✅ Highest priority: swap frame
  if (swap) {
    const [i, j] = swap;
    const left = array[i];
    const right = array[j];
    return `${right} is smaller than ${left}, so we swap them.`;
  }

  // ✅ Next priority: compare frame
  if (compare) {
    const [i, j] = compare;
    const left = array[i];
    const right = array[j];
    return `Comparing ${left} and ${right}.`;
  }

  // Otherwise fall back to activeLine narration
  if (!activeLine) return "Waiting to start...";

  if (activeLine === "bubble.outer")
    return "Starting a new pass. The largest unsorted element will bubble to the end.";

  if (activeLine === "bubble.inner") return "Moving to the next adjacent pair.";

  if (activeLine === "bubble.markSorted")
    return "One element is now in its final sorted position.";

  if (activeLine === "bubble.done") return "Array is fully sorted.";

  return "Processing...";
}

export function SortingPseudocode({
  algorithmKey,
  activeLine,
  array,
  compare,
  swap,
}: Props) {
  const entry = PSEUDOCODE[algorithmKey] ?? {
    title: "Pseudocode",
    lines: [{ id: "none", text: "No pseudocode available" }],
  };

  return (
    <div className="rounded-2xl border border-border bg-surface p-4 space-y-4">
      <div className="text-lg font-mono text-slate-900 dark:text-slate-100">
        {entry.title}
      </div>

      <div className="rounded-lg bg-slate-900/5 dark:bg-slate-800/40 p-3">
        <pre className="text-sm font-mono text-slate-800 dark:text-slate-200 leading-6">
          {entry.lines.map((line) => (
            <div
              key={line.id}
              className={cn(
                "whitespace-pre rounded-md px-2",
                line.id === activeLine &&
                  "bg-amber-300/40 dark:bg-amber-400/20 ring-1 ring-amber-400/40",
              )}
            >
              {line.text}
            </div>
          ))}
        </pre>
      </div>

      <div className="text-xs font-mono text-slate-600 dark:text-slate-400 leading-relaxed">
        {getDescription({ activeLine, array, compare, swap })}
      </div>
    </div>
  );
}
