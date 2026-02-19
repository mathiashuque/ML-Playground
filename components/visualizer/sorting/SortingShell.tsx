"use client";

import { useTranslations } from "next-intl";
import { BarsCanvas } from "./BarsCanvas";
import { SortingControls } from "./SortingControls";
import { SortingStats } from "./SortingStats";
import { useSortingRun } from "@/hooks/useSortingRun";
import { SortingPseudocode } from "@/components/visualizer/sorting/SortingPseudocode";

function describe(run: {
  activeLine?: string;
  array: number[];
  highlights: { compare?: [number, number]; swap?: [number, number] };
}) {
  const { activeLine, array } = run;
  const { compare, swap } = run.highlights;

  if (swap) {
    const [i, j] = swap;
    return `${array[j]} is smaller than ${array[i]} → swapping.`;
  }

  if (compare) {
    const [i, j] = compare;
    return `Comparing ${array[i]} and ${array[j]}.`;
  }

  if (!activeLine) return "Waiting to start…";
  if (activeLine === "bubble.outer") return "Starting a new pass.";
  if (activeLine === "bubble.inner") return "Moving to the next adjacent pair.";
  if (activeLine === "bubble.markSorted")
    return "This bar is now in its final position.";
  if (activeLine === "bubble.done") return "Sorted.";
  return "Processing…";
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
  const statusText = describe(run);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-xl font-mono text-slate-900 dark:text-slate-100">
            {t(`${algorithmKey}.title`)}
          </div>
          <div className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {t(`${algorithmKey}.summary`)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr_320px] gap-4">
        <div className="rounded-2xl border border-border bg-surface p-4 space-y-4">
          <SortingStats metrics={run.metrics} />
          <SortingControls
            size={size}
            setSize={setSize}
            speed={speed}
            setSpeed={setSpeed}
            isPlaying={isPlaying}
            onShuffle={shuffle}
            onReset={reset}
            onStepBack={stepBack}
            onStep={step}
            onPlayPause={playPause}
          />
        </div>

        <BarsCanvas
          array={run.array}
          compare={run.highlights.compare}
          swap={run.highlights.swap}
          sorted={run.highlights.sorted}
          statusText={statusText}
        />

        <SortingPseudocode
          algorithmKey={algorithmKey}
          activeLine={run.activeLine}
          array={run.array}
          compare={run.highlights.compare}
          swap={run.highlights.swap}
        />
      </div>
    </div>
  );
}
