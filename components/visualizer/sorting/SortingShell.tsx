"use client";

import { useTranslations } from "next-intl";
import { BarsCanvas } from "./BarsCanvas";
import { SortingControls } from "./SortingControls";
import { useSortingRun } from "@/hooks/useSortingRun";
import { SortingPseudocode } from "@/components/visualizer/sorting/SortingPseudocode";
import { SortingAlgorithmInfo } from "./SortingAlgorithmInfo";

function safeT(
  t: ReturnType<typeof useTranslations<"sorting">>,
  key: string,
  vars: Record<string, unknown>,
  fallbackKey = "status.processing",
) {
  try {
    const raw = t.raw(key);

    if (typeof raw === "string") {
      const needed = Array.from(raw.matchAll(/\{(\w+)\}/g)).map((m) => m[1]);

      const missing = needed.filter((name) => vars[name] == null);
      if (missing.length) {
        console.debug("[status missing vars]", { key, missing, vars, raw });
      }

      const picked: Record<string, string | number | Date> = {};
      for (const name of needed) {
        picked[name] = (vars[name] ?? "…") as string | number | Date;
      }

      return t(key, picked);
    }

    return t(key, vars as Record<string, string | number | Date>);
  } catch {
    return t(fallbackKey);
  }
}

function describe(
  t: ReturnType<typeof useTranslations<"sorting">>,
  algorithmKey: string,
  run: {
    activeLine?: string;
    array: number[];
    highlights: { compare?: [number, number]; swap?: [number, number] };
    meta?: Record<string, unknown>;
  },
) {
  const { activeLine, array } = run;
  const { compare, swap } = run.highlights;

  if (!activeLine) return t("status.waiting");

  const stepName = activeLine.includes(".")
    ? activeLine.split(".").pop()!
    : activeLine;

  const key = `algorithms.${algorithmKey}.status.${stepName}`;

  const vars: Record<string, string | number | Date> = {};

  const mi = typeof run.meta?.i === "number" ? run.meta.i : undefined;
  const mj = typeof run.meta?.j === "number" ? run.meta.j : undefined;
  const low = typeof run.meta?.low === "number" ? run.meta.low : undefined;
  const high = typeof run.meta?.high === "number" ? run.meta.high : undefined;

  // ✅ NEW: previous i (before increment)
  const prevI =
    typeof run.meta?.prevI === "number"
      ? (run.meta.prevI as number)
      : undefined;

  if (mi !== undefined) vars.i = mi;
  if (prevI !== undefined) vars.prevI = prevI;
  if (mj !== undefined) vars.j = mj;
  if (low !== undefined) vars.low = low;
  if (high !== undefined) vars.high = high;

  if (compare) {
    vars.a = array[compare[0]];
    vars.b = array[compare[1]];
  } else if (mi !== undefined) {
    vars.a = array[mi];
  }

  if (swap) {
    // NOTE: swap highlights are indices *after* the swap has been applied in applyStep
    // Your current convention shows "left/right" based on post-swap array values.
    vars.left = array[swap[1]];
    vars.right = array[swap[0]];
  }

  const mid =
    typeof run.meta?.mid === "number" ? (run.meta.mid as number) : undefined;
  const midPlus =
    typeof run.meta?.midPlus === "number"
      ? (run.meta.midPlus as number)
      : undefined;

  const index =
    typeof run.meta?.index === "number"
      ? (run.meta.index as number)
      : undefined;

  const value =
    typeof run.meta?.value === "number"
      ? (run.meta.value as number)
      : undefined;

  const min =
    typeof run.meta?.min === "number" ? (run.meta.min as number) : undefined;
  if (min !== undefined) vars.min = min;

  const keyValue =
    typeof run.meta?.key === "number" ? (run.meta.key as number) : undefined;
  if (keyValue !== undefined) vars.key = keyValue;

  if (mid === undefined && low !== undefined && high !== undefined) {
    vars.mid = Math.floor((low + high) / 2);
  }
  if (vars.mid != null && vars.midPlus == null) {
    vars.midPlus = (vars.mid as number) + 1;
  }
  if (mid !== undefined) vars.mid = mid;
  if (midPlus !== undefined) vars.midPlus = midPlus;
  if (index !== undefined) vars.index = index;
  if (value !== undefined) vars.value = value;

  const pass = typeof run.meta?.pass === "number" ? run.meta.pass : undefined;
  if (pass !== undefined) vars.pass = pass;

  const pivotValue =
    typeof run.meta?.pivotValue === "number" ? run.meta.pivotValue : undefined;

  const pivotIndex =
    typeof run.meta?.pivotIndex === "number" ? run.meta.pivotIndex : undefined;

  if (pivotValue !== undefined) {
    vars.pivot = pivotValue;
  } else if (pivotIndex !== undefined) {
    vars.pivot = array[pivotIndex];
  }

  return safeT(t, key, vars);
}

export function SortingShell({ algorithmKey }: { algorithmKey: string }) {
  const t = useTranslations("sorting");

  const {
    run,
    size,
    speed,
    isPlaying,
    setSize,
    setSpeed,
    shuffle,
    reset,
    step,
    stepBack,
    playPause,
  } = useSortingRun({ algorithmKey });

  const statusText = describe(t, algorithmKey, run);

  const activeRange =
    run.meta?.low != null && run.meta?.high != null
      ? ([run.meta.low as number, run.meta.high as number] as [number, number])
      : undefined;

  return (
    // SortingShell
    <div className="space-y-4">
      <SortingAlgorithmInfo algorithmKey={algorithmKey} />

      <div className="grid grid-cols-1 lg:grid-cols-[auto_1fr] gap-4">
        {" "}
        {/* Left: pseudocode */}
        <div className="min-h-0 flex">
          <SortingPseudocode
            algorithmKey={algorithmKey}
            activeLine={run.activeLine}
          />
        </div>
        {/* Right: bars + controls */}
        <div className="rounded-2xl border border-border bg-surface p-2 min-w-0 min-h-0 flex flex-col gap-1 overflow-auto">
          <BarsCanvas
            array={run.array}
            compare={run.highlights.compare}
            swap={run.highlights.swap}
            sorted={run.highlights.sorted}
            cursorIndex={run.highlights.cursor}
            activeRange={activeRange}
            statusText={statusText}
            size={size}
            setSize={setSize}
            speed={speed}
            setSpeed={setSpeed}
          />

          <div className="shrink-0">
            <SortingControls
              isPlaying={isPlaying}
              onShuffle={shuffle}
              onReset={reset}
              onStepBack={stepBack}
              onStep={step}
              onPlayPause={playPause}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
