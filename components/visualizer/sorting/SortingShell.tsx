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

  if (compare) {
    vars.a = array[compare[0]];
    vars.b = array[compare[1]];
  } else if (mi !== undefined) {
    vars.a = array[mi];
  }

  if (swap) {
    vars.left = array[swap[1]];
    vars.right = array[swap[0]];
  }

  const pivotValue =
    typeof run.meta?.pivotValue === "number" ? run.meta.pivotValue : undefined;

  const pivotIndex =
    typeof run.meta?.pivotIndex === "number" ? run.meta.pivotIndex : undefined;

  // Prefer the explicit value, but fall back to reading from the array.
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
            cursor={run.highlights.cursor}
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
