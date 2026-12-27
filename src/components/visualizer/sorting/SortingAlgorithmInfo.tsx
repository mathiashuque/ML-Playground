"use client";

import { AlgorithmInfoCard } from "@/components/visualizer/AlgorithmInfoCard";
import { CheckCircle2, MoveHorizontal } from "lucide-react";

export function SortingAlgorithmInfo({ algorithmKey }: { algorithmKey: string }) {
  return (
    <AlgorithmInfoCard
      algorithmKey={algorithmKey}
      algoNamespace="sorting.algorithms"
      infoNamespace="sorting.info"
      capabilities={[
        {
          icon: CheckCircle2,
          labelKey: "stable",
          get: (c) => (c ? (c).stable as boolean | undefined : undefined),
        },
        {
          icon: MoveHorizontal,
          labelKey: "inPlace",
          get: (c) => (c ? (c).inPlace as boolean | undefined : undefined),
        },
      ]}
    />
  );
}
