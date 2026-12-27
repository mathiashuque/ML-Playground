"use client";

import { PlaybackControls } from "@/components/visualizer/PlaybackControls";
import { Wand2 } from "lucide-react";

export function GraphControls({
  isPlaying,
  onGenerate,
  onReset,
  onStep,
  onStepBack,
  onPlayPause,
}: {
  isPlaying: boolean;
  onGenerate: () => void;
  onReset: () => void;
  onStep: () => void;
  onStepBack: () => void;
  onPlayPause: () => void;
}) {
  return (
    <PlaybackControls
      isPlaying={isPlaying}
      onStepBack={onStepBack}
      onPlayPause={onPlayPause}
      onStep={onStep}
      onReset={onReset}
      leading={[
        {
          key: "generate",
          icon: Wand2,
          onClick: onGenerate,
          title: "Generate graph",
          ariaLabel: "Generate graph",
        },
      ]}
    />
  );
}
