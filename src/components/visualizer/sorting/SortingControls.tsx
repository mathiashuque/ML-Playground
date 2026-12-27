"use client";

import { PlaybackControls } from "@/components/visualizer/PlaybackControls";
import { Shuffle } from "lucide-react";

export function SortingControls({
  isPlaying,
  onShuffle,
  onReset,
  onStep,
  onStepBack,
  onPlayPause,
}: {
  isPlaying: boolean;
  onShuffle: () => void;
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
          key: "shuffle",
          icon: Shuffle,
          onClick: onShuffle,
          title: "Shuffle",
          ariaLabel: "Shuffle",
        },
      ]}
    />
  );
}
