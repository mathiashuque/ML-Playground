"use client";

import * as React from "react";
import { useTranslator } from "@/i18n/translator-context";
import type { Translator } from "@/i18n/translator";

type VisualizerShellProps<
  TRun extends { activeLine?: string | null },
  TInfoProps extends Record<string, unknown>,
  TPseudoProps extends Record<string, unknown>,
  TCanvasProps extends Record<string, unknown>,
  TControlsProps extends Record<string, unknown>,
> = {
  algorithmKey: string;

  /** Message namespace, e.g. "sorting" | "pathfinding" | "graphs" */
  tNamespace: string;

  /** Hook that powers this visualizer (sorting/pathfinding/graph). */
  useRun: (args: { algorithmKey: string }) => {
    run: TRun;
    isPlaying: boolean;
    [key: string]: unknown;
  };

  /** Builds the status text */
  describeStatus: (
    t: Translator,
    algorithmKey: string,
    run: TRun,
  ) => string;

  /** Left border border-border bg-surface */
  AlgorithmInfo: React.ComponentType<TInfoProps>;
  Pseudocode: React.ComponentType<TPseudoProps>;

  /** Right border border-border bg-surface */
  Canvas: React.ComponentType<TCanvasProps>;
  Controls: React.ComponentType<TControlsProps>;

  /** Map hook return -> props for each child */
  getInfoProps: (ctx: {
    algorithmKey: string;
    t: Translator;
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
    t: Translator;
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
    t: Translator;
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
    t: Translator;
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
  const t = useTranslator(tNamespace);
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
      <div className="border border-border bg-surface min-w-0 min-h-0 flex flex-col gap-2 overflow-auto p-3">
        {" "}
        <Canvas {...canvasProps} />
        <div className="shrink-0">
          <Controls {...controlsProps} />
        </div>
      </div>
    </div>
  );
}
