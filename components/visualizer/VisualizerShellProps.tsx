"use client";

import * as React from "react";
import { useTranslations } from "next-intl";

type VisualizerShellProps<
  TRun extends { activeLine?: string | null },
  TInfoProps extends Record<string, unknown>,
  TPseudoProps extends Record<string, unknown>,
  TCanvasProps extends Record<string, unknown>,
  TControlsProps extends Record<string, unknown>,
> = {
  algorithmKey: string;

  /** next-intl namespace, e.g. "sorting" | "pathfinding" | "graphs" */
  tNamespace: string;

  /** Hook that powers this visualizer (sorting/pathfinding/graph). */
  useRun: (args: { algorithmKey: string }) => {
    run: TRun;
    isPlaying: boolean;
    [key: string]: unknown;
  };

  /** Builds the status text */
  describeStatus: (
    t: ReturnType<typeof useTranslations>,
    algorithmKey: string,
    run: TRun,
  ) => string;

  /** Left panel */
  AlgorithmInfo: React.ComponentType<TInfoProps>;
  Pseudocode: React.ComponentType<TPseudoProps>;

  /** Right panel */
  Canvas: React.ComponentType<TCanvasProps>;
  Controls: React.ComponentType<TControlsProps>;

  /** Map hook return -> props for each child */
  getInfoProps: (ctx: {
    algorithmKey: string;
    t: ReturnType<typeof useTranslations>;
    state: ReturnType<
      VisualizerShellProps<
        TRun,
        TInfoProps,
        TPseudoProps,
        TCanvasProps,
        TControlsProps
      >["useRun"]
    >;
  }) => TInfoProps;

  getPseudocodeProps: (ctx: {
    algorithmKey: string;
    t: ReturnType<typeof useTranslations>;
    state: ReturnType<
      VisualizerShellProps<
        TRun,
        TInfoProps,
        TPseudoProps,
        TCanvasProps,
        TControlsProps
      >["useRun"]
    >;
  }) => TPseudoProps;

  getCanvasProps: (ctx: {
    algorithmKey: string;
    t: ReturnType<typeof useTranslations>;
    state: ReturnType<
      VisualizerShellProps<
        TRun,
        TInfoProps,
        TPseudoProps,
        TCanvasProps,
        TControlsProps
      >["useRun"]
    >;
    statusText: string;
  }) => TCanvasProps;

  getControlsProps: (ctx: {
    algorithmKey: string;
    t: ReturnType<typeof useTranslations>;
    state: ReturnType<
      VisualizerShellProps<
        TRun,
        TInfoProps,
        TPseudoProps,
        TCanvasProps,
        TControlsProps
      >["useRun"]
    >;
  }) => TControlsProps;
};

export function VisualizerShell<
  TRun extends { activeLine?: string | null },
  TInfoProps extends Record<string, unknown>,
  TPseudoProps extends Record<string, unknown>,
  TCanvasProps extends Record<string, unknown>,
  TControlsProps extends Record<string, unknown>,
>({
  algorithmKey,
  tNamespace,
  useRun,
  describeStatus,
  AlgorithmInfo,
  Pseudocode,
  Canvas,
  Controls,
  getInfoProps,
  getPseudocodeProps,
  getCanvasProps,
  getControlsProps,
}: VisualizerShellProps<
  TRun,
  TInfoProps,
  TPseudoProps,
  TCanvasProps,
  TControlsProps
>) {
  const t = useTranslations(tNamespace);
  const state = useRun({ algorithmKey });

  const statusText = describeStatus(t, algorithmKey, state.run);

  const infoProps = getInfoProps({ algorithmKey, t, state });
  const pseudoProps = getPseudocodeProps({ algorithmKey, t, state });
  const canvasProps = getCanvasProps({ algorithmKey, t, state, statusText });
  const controlsProps = getControlsProps({ algorithmKey, t, state });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 min-h-0">
      {/* Left column: 2 rows (AlgorithmInfo, Pseudocode) */}
      <div className="min-h-0 flex flex-col gap-4">
        <AlgorithmInfo {...infoProps} />

        <div className="min-h-0 flex">
          <Pseudocode {...pseudoProps} />
        </div>
      </div>

      {/* Right column: canvas + controls (as before) */}
      <div className="rounded-2xl bg-surface p-2 min-w-0 min-h-0 flex flex-col gap-1 overflow-auto">
        <Canvas {...canvasProps} />

        <div className="shrink-0">
          <Controls {...controlsProps} />
        </div>
      </div>
    </div>
  );
}