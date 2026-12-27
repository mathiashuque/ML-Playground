"use client";

import { AlgorithmInfoCard } from "@/components/visualizer/AlgorithmInfoCard";
import {
  Target,
  Network,
  ArrowLeftRight,
  ShieldCheck,
  ShieldX,
} from "lucide-react";

export function GraphAlgorithmInfo({ algorithmKey }: { algorithmKey: string }) {
  return (
    <AlgorithmInfoCard
      algorithmKey={algorithmKey}
      algoNamespace="graphs.algorithms"
      infoNamespace="graphs.info"
      capabilities={[
        {
          icon: Target,
          labelKey: "optimal",
          get: (c) => (c ? (c.optimal as boolean | undefined) : undefined),
        },
        {
          icon: Network,
          labelKey: "weighted",
          get: (c) => (c ? (c.weighted as boolean | undefined) : undefined),
        },
        {
          icon: ArrowLeftRight,
          labelKey: "directed",
          get: (c) => (c ? (c.directed as boolean | undefined) : undefined),
        },
        {
          icon: ShieldX,
          labelKey: "negativeWeights",
          get: (c) =>
            c ? (c.negativeWeights as boolean | undefined) : undefined,
          iconForValue: (v) => (v ? ShieldCheck : ShieldX),
        },
      ]}
    />
  );
}
