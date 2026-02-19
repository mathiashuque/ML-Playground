"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/components/navbar/utils";

export function BarsCanvas({
  array,
  compare,
  swap,
  sorted,
  cursor,
  statusText,
}: {
  array: number[];
  compare?: [number, number];
  swap?: [number, number];
  sorted: Set<number>;
  cursor?: [number, number];
  statusText?: string;
}) {
  const t = useTranslations("sorting");
  const max = Math.max(...array, 1);

  return (
    <div className="relative w-full rounded-2xl border border-border bg-surface p-4 space-y-4">
      {!!statusText && (
        <div className="pointer-events-none absolute left-4 top-4 z-10">
          <div
            className={cn(
              "inline-flex max-w-full items-center rounded-xl px-3 py-2",
              "bg-slate-900/70 text-white backdrop-blur",
              "text-xs md:text-sm font-mono",
              "ring-1 ring-white/10",
            )}
          >
            {statusText}
          </div>
        </div>
      )}

      <div className="pt-16">
        <div className="flex items-end gap-1 h-80 md:h-105">
          {array.map((v, idx) => {
            const h = (v / max) * 100;

            const isCompare = compare?.includes(idx);
            const isSwap = swap?.includes(idx);
            const isSorted = sorted.has(idx);
            const isCursor = cursor?.includes(idx);

            const state = isSwap
              ? "swap"
              : isCompare
                ? "compare"
                : isCursor
                  ? "cursor"
                  : isSorted
                    ? "sorted"
                    : "unsorted";

            return (
              <div
                key={idx}
                className={cn(
                  "flex-1 rounded-md transition-all duration-150",
                  state === "unsorted" &&
                    "bg-slate-400/40 dark:bg-slate-500/30",
                  state === "sorted" &&
                    "bg-emerald-500 ring-2 ring-emerald-400/60",
                  state === "cursor" && "bg-sky-400/60 ring-2 ring-sky-300/40",
                  state === "compare" &&
                    "bg-amber-400 ring-2 ring-amber-300/70",
                  state === "swap" && "bg-red-500 ring-2 ring-red-400/70",
                )}
                style={{ height: `${h}%` }}
                title={`${v}`}
              />
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap gap-4 text-xs font-mono text-slate-600 dark:text-slate-400">
        <LegendItem
          color="bg-slate-400/60 dark:bg-slate-500/50"
          label={t("canvas.legend.unsorted")}
        />
        <LegendItem color="bg-amber-400" label={t("canvas.legend.comparing")} />
        <LegendItem color="bg-red-500" label={t("canvas.legend.swapping")} />
        <LegendItem color="bg-emerald-500" label={t("canvas.legend.sorted")} />
      </div>
    </div>
  );
}

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className={cn("w-4 h-4 rounded-sm", color)} />
      <span>{label}</span>
    </div>
  );
}
