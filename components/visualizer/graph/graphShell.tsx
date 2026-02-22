"use client";

import { useGraphRun } from "@/hooks/useGraphRun";
import { GraphPseudocode } from "./graphPseudocode";
import { GraphAlgorithmInfo } from "./graphAlgorithmInfo";
import { GraphCanvas } from "./canvas/GraphCanvas";
import { GraphControls } from "./GraphControls";
import { describeGraphStatus } from "@/lib/graph/DescribeGraphRun";
import { VisualizerShell } from "../VisualizerShellProps";

export function GraphShell({ algorithmKey }: { algorithmKey: string }) {
  return (
    <VisualizerShell
      algorithmKey={algorithmKey}
      tNamespace="graphs"
      useRun={useGraphRun}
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
        statusText,
        speed: state.speed as number,
        setSpeed: state.setSpeed as (speed: number) => void,
        nodeCount: state.nodeCount as number,
        setNodeCount: state.setNodeCount as (count: number) => void,
        onNodeClick: state.onNodeClick as ((id: string) => void) | undefined,
      })}
      getControlsProps={({ state }) => ({
        isPlaying: state.isPlaying,
        onGenerate: state.generate as () => void,
        onReset: state.reset as () => void,
        onStepBack: state.stepBack as () => void,
        onStep: state.step as () => void,
        onPlayPause: state.playPause as () => void,
      })}
    />
  );
}