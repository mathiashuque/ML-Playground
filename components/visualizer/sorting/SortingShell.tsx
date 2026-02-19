"use client";

import { useTranslations } from "next-intl";
import { BarsCanvas } from "./BarsCanvas";
import { SortingControls } from "./SortingControls";
import { SortingStats } from "./SortingStats";
import { useSortingRun } from "@/hooks/useSortingRun";
import { SortingPseudocode } from "@/components/visualizer/sorting/SortingPseudocode";
import { SortingAlgorithmInfo } from "./SortingAlgorithmInfo";

function describe(
  t: ReturnType<typeof useTranslations<"sorting">>,
  run: {
    activeLine?: string;
    array: number[];
    highlights: { compare?: [number, number]; swap?: [number, number] };
  },
) {
  const { activeLine, array } = run;
  const { compare, swap } = run.highlights;

  if (swap) {
    const [i, j] = swap;
    return t("status.swap", { left: array[j], right: array[i] });
  }

  if (compare) {
    const [i, j] = compare;
    return t("status.compare", { a: array[i], b: array[j] });
  }

  if (!activeLine) return t("status.waiting");
  if (activeLine === "bubble.outer") return t("status.passStart");
  if (activeLine === "bubble.inner") return t("status.nextPair");
  if (activeLine === "bubble.markSorted") return t("status.markSorted");
  if (activeLine === "bubble.done") return t("status.done");
  return t("status.processing");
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

  const statusText = describe(t, run);

  return (
    <div className="space-y-6">
      <SortingAlgorithmInfo algorithmKey={algorithmKey} />

      {/* 2 columns now: main (stretches) + pseudocode */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-4">
        {/* Main card: bars on top, controls at bottom */}
        <div className="rounded-2xl border border-border bg-surface p-4 flex flex-col min-w-0">
          <div className="flex-1 min-h-90">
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
          </div>

          {/* Bottom controls area */}
          <div className="mt-4 space-y-4">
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

        <SortingPseudocode
          algorithmKey={algorithmKey}
          activeLine={run.activeLine}
        />
      </div>
    </div>
  );
}
