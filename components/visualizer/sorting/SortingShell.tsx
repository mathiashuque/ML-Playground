"use client";

import { useTranslations } from "next-intl";
import { BarsCanvas } from "./BarsCanvas";
import { SortingControls } from "./SortingControls";
import { useSortingRun } from "@/hooks/useSortingRun";
import { SortingPseudocode } from "@/components/visualizer/sorting/SortingPseudocode";
import { SortingAlgorithmInfo } from "./SortingAlgorithmInfo";
import { describeStatus } from "@/lib/sorting/describe";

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

  const statusText = describeStatus(t, algorithmKey, run);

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
