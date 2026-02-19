"use client";

import { cn } from "@/components/navbar/utils";

export function BarsCanvas({
  array,
  compare,
  swap,
  sorted,
}: {
  array: number[];
  compare?: [number, number];
  swap?: [number, number];
  sorted: Set<number>;
}) {
  const max = Math.max(...array, 1);

  return (
    <div className="w-full rounded-2xl border border-border bg-surface p-4">
      <div className="flex items-end gap-1 h-[320px] md:h-[420px]">
        {array.map((v, idx) => {
          const h = (v / max) * 100;

          const isCompare = compare?.includes(idx);
          const isSwap = swap?.includes(idx);
          const isSorted = sorted.has(idx);

          return (
            <div
              key={idx}
              className={cn(
                "flex-1 rounded-md transition-colors",
                "bg-slate-400/40 dark:bg-slate-500/30",
                isCompare && "bg-accent/60",
                isSwap && "bg-accent",
                isSorted && "bg-accent/30",
              )}
              style={{ height: `${h}%` }}
              title={`${v}`}
            />
          );
        })}
      </div>
    </div>
  );
}
