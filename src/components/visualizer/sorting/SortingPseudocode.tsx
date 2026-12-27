"use client";

import { PseudocodePanel } from "@/components/visualizer/PseudocodePanel";

export function SortingPseudocode({
  algorithmKey,
  activeLine,
}: {
  algorithmKey: string;
  activeLine?: string;
}) {
  return (
    <PseudocodePanel
      basePath={`sorting.algorithms.${algorithmKey}`}
      activeLine={activeLine}
    />
  );
}
