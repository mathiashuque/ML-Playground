"use client";

import { useGraphRun } from "@/hooks/useGraphRun";
import { VisualizerShell } from "../VisualizerShellProps";
import React from "react";
import { describeGraphStatus } from "@/lib/graph/DescribeGraphRun";
import { GraphAlgorithmInfo } from "./graphAlgorithmInfo";
import { GraphPseudocode } from "./graphPseudocode";
import { GraphCanvas } from "./canvas/GraphCanvas";
import { GraphControls } from "./GraphControls";

const algorithmConfig: Record<string, { forceDirected?: boolean }> = {
  "topological-sort": { forceDirected: true },
  "prim": { forceDirected: false },
  "kruskal": { forceDirected: false },
};

export function GraphShell({ algorithmKey }: { algorithmKey: string }) {
  const forcedDirection = algorithmConfig[algorithmKey]?.forceDirected;

  // ✅ wrapper hook that VisualizerShell will call
  const useRun = ({ algorithmKey }: { algorithmKey: string }) => {
    const state = useGraphRun({
      algorithmKey,
      directed: forcedDirection ?? false, // initial value
    });

    // ✅ if forced, keep the internal state in sync
    React.useEffect(() => {
      if (
        forcedDirection !== undefined &&
        state.isDirected !== forcedDirection
      ) {
        state.setIsDirected(forcedDirection);
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [forcedDirection, algorithmKey]);

    return state;
  };

  return (
    <VisualizerShell
      algorithmKey={algorithmKey}
      tNamespace="graphs"
      useRun={useRun}
      describeStatus={describeGraphStatus}
      AlgorithmInfo={GraphAlgorithmInfo}
      Pseudocode={GraphPseudocode}
      Canvas={GraphCanvas}
      Controls={GraphControls}
      getInfoProps={({ algorithmKey }) => ({ algorithmKey })}
      getPseudocodeProps={({ algorithmKey, state }) => ({
        algorithmKey,
        activeLine: state.run.activeLine,
      })}
      getCanvasProps={({ state, statusText }) => ({
        nodes: state.run.graph.nodes,
        edges: state.run.graph.edges,
        visited: state.run.highlights.visited,
        frontier: state.run.highlights.frontier,
        path: state.run.highlights.path,
        current: state.run.highlights.current,
        result: state.run.result,
        statusText,
        speed: state.speed as number,
        isDirected: state.isDirected as boolean, // now correct
        setSpeed: state.setSpeed as (speed: number) => void,
        nodeCount: state.nodeCount as number,
        setNodeCount: state.setNodeCount as (count: number) => void,
        onNodeClick: state.onNodeClick as ((id: string) => void) | undefined,
      })}
      getControlsProps={({ state }) => ({
        isPlaying: state.isPlaying,
        isDirected: state.isDirected as boolean,
        setIsDirected:
          forcedDirection !== undefined
            ? () => {} // disable toggle when forced
            : (state.setIsDirected as (v: boolean) => void),
        onGenerate: state.generate as () => void,
        onReset: state.reset as () => void,
        onStepBack: state.stepBack as () => void,
        onStep: state.step as () => void,
        onPlayPause: state.playPause as () => void,
      })}
    />
  );
}
