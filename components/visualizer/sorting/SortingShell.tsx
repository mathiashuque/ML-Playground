"use client";

import { useTranslations } from "next-intl";
import { BarsCanvas } from "./BarsCanvas";
import { SortingControls } from "./SortingControls";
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
