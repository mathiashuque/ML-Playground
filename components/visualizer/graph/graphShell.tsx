"use client";

import { useTranslations } from "next-intl";

import { GraphControls } from "./GraphControls";

// You’ll implement this hook similar to useSortingRun (same API shape).

// Optional: implement later (mirrors describeStatus pattern)

import { GraphPseudocode } from "./graphPseudocode";
import { GraphAlgorithmInfo } from "./graphAlgorithmInfo";
import { useGraphRun } from "@/hooks/useGraphRun";
import { describeGraphStatus } from "@/lib/graph/DescribeGraphRun";
import { GraphCanvas } from "./canvas/GraphCanvas";

export function GraphShell({ algorithmKey }: { algorithmKey: string }) {
  const t = useTranslations("graphs");

  const {
    run,
    speed,
    nodeCount,
    isPlaying,
    setSpeed,
    setNodeCount,

    generate,
    reset,
    step,
    stepBack,
    playPause,

    onNodeClick,
  } = useGraphRun({ algorithmKey });

  const statusText = describeGraphStatus(t, algorithmKey, run);

  return (
    <div className="space-y-4">
      <GraphAlgorithmInfo algorithmKey={algorithmKey} />

      <div className="grid grid-cols-1 lg:grid-cols-[auto_1fr] gap-4">
        {/* Left: pseudocode */}
        <div className="min-h-0 flex">
          <GraphPseudocode
            algorithmKey={algorithmKey}
            activeLine={run.activeLine}
          />
        </div>

        {/* Right: graph + controls */}
        <div className="rounded-2xl border border-border bg-surface p-2 min-w-0 min-h-0 flex flex-col gap-1 overflow-auto">
          <GraphCanvas
            nodes={run.graph.nodes}
            edges={run.graph.edges}
            visited={run.highlights.visited}
            frontier={run.highlights.frontier}
            path={run.highlights.path}
            current={run.highlights.current}
            statusText={statusText}
            speed={speed}
            setSpeed={setSpeed}
            nodeCount={nodeCount}
            setNodeCount={setNodeCount}
            onNodeClick={onNodeClick}
          />

          <div className="shrink-0">
            <GraphControls
              isPlaying={isPlaying}
              onGenerate={generate}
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