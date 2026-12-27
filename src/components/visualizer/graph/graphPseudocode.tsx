"use client";

import { PseudocodePanel } from "@/components/visualizer/PseudocodePanel";

export function GraphPseudocode({
  algorithmKey,
  activeLine,
}: {
  algorithmKey: string;
  activeLine?: string;
}) {
  return (
    <PseudocodePanel
      basePath={`graphs.algorithms.${algorithmKey}`}
      activeLine={activeLine}
    />
  );
}
