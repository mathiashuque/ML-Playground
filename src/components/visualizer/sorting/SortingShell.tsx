"use client";

import { useSortingRun } from "@/lib/hooks/use-sorting-run";
import { SortingPseudocode } from "@/components/visualizer/sorting/SortingPseudocode";
import { SortingAlgorithmInfo } from "./SortingAlgorithmInfo";
import { BarsCanvas } from "./BarsCanvas";
import { SortingControls } from "./SortingControls";
import { describeStatus } from "@/lib/sorting/describe";
import { VisualizerShell } from "../VisualizerShell";

export function SortingShell({ algorithmKey }: { algorithmKey: string }) {
  return (
    <VisualizerShell
      key={algorithmKey}
      algorithmKey={algorithmKey}
      tNamespace="sorting"
      useRun={useSortingRun}
      describeStatus={describeStatus}
      AlgorithmInfo={SortingAlgorithmInfo}
      Pseudocode={SortingPseudocode}
      Canvas={BarsCanvas}
      Controls={SortingControls}
      getInfoProps={({ algorithmKey }: { algorithmKey: string }) => ({ algorithmKey })}
      getPseudocodeProps={({ algorithmKey, state }) => ({
        algorithmKey,
        activeLine: state.run.activeLine,
      })}
      getCanvasProps={({ state, statusText }) => {
        const activeRange =
          state.run.meta?.low != null && state.run.meta?.high != null
            ? ([state.run.meta.low as number, state.run.meta.high as number] as [number, number])
            : undefined;

        return {
          array: state.run.array,
          compare: state.run.highlights.compare,
          swap: state.run.highlights.swap,
          sorted: state.run.highlights.sorted,
          cursorIndex: state.run.highlights.cursor,
          activeRange,
          statusText,
          size: state.size as number,
          setSize: state.setSize as (size: number) => void,
          speed: state.speed as number,
          setSpeed: state.setSpeed as (ms: number) => void,
        };
      }}
      getControlsProps={({ state }) => ({
        isPlaying: state.isPlaying,
        onShuffle: state.shuffle as () => void,
        onReset: state.reset as () => void,
        onStepBack: state.stepBack as () => void,
        onStep: state.step as () => void,
        onPlayPause: state.playPause as () => void,
      })}
    />
  );
}
