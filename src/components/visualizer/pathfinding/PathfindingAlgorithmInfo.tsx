"use client";

import { AlgorithmInfoCard } from "@/components/visualizer/AlgorithmInfoCard";
import { Route, Target } from "lucide-react";

export function PathfindingAlgorithmInfo({ algorithmKey }: { algorithmKey: string }) {
  return (
    <AlgorithmInfoCard
      algorithmKey={algorithmKey}
      algoNamespace="pathfinding.algorithms"
      infoNamespace="pathfinding.info"
      capabilities={[
        {
          icon: Route,
          labelKey: "optimal",
          get: (c) => (c ? (c).optimal as boolean | undefined : undefined),
        },
        {
          icon: Target,
          labelKey: "weighted",
          get: (c) => (c ? (c).weighted as boolean | undefined : undefined),
        },
      ]}
    />
  );
}
