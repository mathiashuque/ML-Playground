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

export function SortingPseudocode({ algorithmKey, activeLine }: Props) {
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
    </div>
  );
}
