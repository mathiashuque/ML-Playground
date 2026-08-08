"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { NumberField } from "@/components/ui/number-field";
import { SliderControl } from "@/components/ui/slider-control";
import { MetricsPanel } from "@/components/ui/metrics-panel";
import {
  REGRESSION_OUTLIER_COUNT,
  buildRegressionDataset,
  type RegressionDataset,
} from "@/lib/ml/regression-dataset";
import {
  GRADIENT_DESCENT_MAX_ITERATIONS,
  evaluateGradientDescentStep,
  fitOls,
  meanSquaredError,
  rSquared,
  type LineModel,
} from "@/lib/ml/linear-regression";
import { formatBoundedNumber, formatMse } from "@/lib/ml/format";
import type { Point2D } from "@/lib/ml/point";
import {
  LEARNING_RATE_MAX,
  LEARNING_RATE_MIN,
  NOISE_MAX,
  NOISE_MIN,
  POINT_COUNT_MAX,
  POINT_COUNT_MIN,
  SEED_MAX,
  SEED_MIN,
  type RegressionParams,
} from "@/lib/params/regression-params";
import { clamp } from "@/lib/strict-number";
import { useUndoableState } from "@/lib/hooks/use-undoable-state";
import { useUndoShortcut } from "@/lib/hooks/use-undo-shortcut";
import { UndoButton } from "@/components/ui/undo-button";
import type { Locale } from "@/i18n/config";
import { RegressionChart } from "./regression-chart";
import { LossChart } from "./loss-chart";
import { PointsTable } from "./points-table";
import { getRegressionContent } from "./content";

interface PointsState {
  points: Point2D[];
  outlierFlags: boolean[];
}

const OUTLIER_COUNT = REGRESSION_OUTLIER_COUNT;
const STEP_INTERVAL_MS = 400;

interface GradientDescentState {
  model: LineModel;
  iteration: number;
  lossHistory: number[];
  converged: boolean;
  diverged: boolean;
}

function initialGdState(points: Point2D[]): GradientDescentState {
  const model = { slope: 0, intercept: 0 };
  return {
    model,
    iteration: 0,
    lossHistory: [meanSquaredError(points, model)],
    converged: false,
    diverged: false,
  };
}

/** True once the run is over — converged, diverged, or hit the iteration cap. */
function isGdFinished(state: GradientDescentState): boolean {
  return state.converged || state.diverged || state.iteration >= GRADIENT_DESCENT_MAX_ITERATIONS;
}

/**
 * One gradient-descent step, shared by manual stepping, the play loop, and
 * "run to convergence" so divergence is only detected in one place. A learning
 * rate that's too high can make the loss grow without bound instead of
 * shrinking — the model becomes non-finite. That's a valid, expected outcome
 * to demonstrate, but it must stop the run and be flagged rather than feed
 * `NaN`/`Infinity` into the chart's SVG coordinates.
 */
function advanceGd(
  current: GradientDescentState,
  points: Point2D[],
  learningRate: number,
): GradientDescentState {
  if (isGdFinished(current)) return current;

  const step = evaluateGradientDescentStep(
    points,
    current.model,
    current.lossHistory[current.lossHistory.length - 1],
    learningRate,
  );

  return {
    model: step.model,
    iteration: current.iteration + 1,
    lossHistory: [...current.lossHistory, step.loss],
    converged: step.converged,
    diverged: step.diverged,
  };
}

function trainingStatus(
  state: GradientDescentState,
  playing: boolean,
  hasPoints: boolean,
  content: ReturnType<typeof getRegressionContent>,
): { label: string; detail: string } {
  const { statusLabels: labels, statusDetails: details } = content;
  if (!hasPoints) {
    return { label: labels.ready, detail: details.noPoints };
  }
  if (state.diverged) {
    return { label: labels.diverged, detail: details.diverged };
  }
  if (state.converged) {
    return { label: labels.converged, detail: details.converged(state.iteration) };
  }
  if (state.iteration >= GRADIENT_DESCENT_MAX_ITERATIONS) {
    return { label: labels.limit, detail: details.limit(GRADIENT_DESCENT_MAX_ITERATIONS) };
  }
  if (playing) {
    return { label: labels.running, detail: details.running(state.iteration, GRADIENT_DESCENT_MAX_ITERATIONS) };
  }
  if (state.iteration > 0) {
    return { label: labels.paused, detail: details.paused(state.iteration) };
  }
  return { label: labels.ready, detail: details.readyToStart };
}

interface RegressionPlaygroundProps {
  initialParams: RegressionParams;
  initialDataset: RegressionDataset;
  lang: Locale;
}

export function RegressionPlayground({ initialParams, initialDataset, lang }: RegressionPlaygroundProps) {
  const content = getRegressionContent(lang);
  const [params, setParams] = useState(initialParams);
  const pointsUndo = useUndoableState<PointsState>({
    points: initialDataset.points,
    outlierFlags: initialDataset.outlierFlags,
  });
  const { points, outlierFlags } = pointsUndo.state;
  const [gd, setGd] = useState<GradientDescentState>(() => initialGdState(initialDataset.points));
  const [playing, setPlaying] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const olsModel = useMemo(() => fitOls(points), [points]);
  const hasPoints = points.length > 0;

  const stopPlayback = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setPlaying(false);
  }, []);

  function regenerate(next: RegressionParams) {
    stopPlayback();
    const { points: nextPoints, outlierFlags: nextFlags } = buildRegressionDataset(next);
    pointsUndo.reset({ points: nextPoints, outlierFlags: nextFlags });
    setGd(initialGdState(nextPoints));
    setAnnouncement(content.announcements.datasetRegenerated);
  }

  function handleParamChange(patch: Partial<RegressionParams>) {
    const next = { ...params, ...patch };
    setParams(next);
    if (
      patch.seed !== undefined ||
      patch.pointCount !== undefined ||
      patch.noise !== undefined ||
      patch.outliers !== undefined
    ) {
      regenerate(next);
    }
  }

  function handleNewSeed() {
    const nextSeed = Math.floor(Math.random() * (SEED_MAX - SEED_MIN + 1)) + SEED_MIN;
    handleParamChange({ seed: nextSeed });
  }

  function handlePointsChange(next: Point2D[]) {
    stopPlayback();
    pointsUndo.setLive({ points: next, outlierFlags: next.map(() => false) });
    setGd(initialGdState(next));
  }

  function handlePointsCommit() {
    pointsUndo.commit();
  }

  function handlePointsCommittedChange(next: Point2D[]) {
    stopPlayback();
    pointsUndo.setCommitted({ points: next, outlierFlags: next.map(() => false) });
    setGd(initialGdState(next));
  }

  function handleUndoPoints() {
    if (!pointsUndo.canUndo) return;
    stopPlayback();
    const restored = pointsUndo.undo();
    if (restored) setGd(initialGdState(restored.points));
    setAnnouncement(content.announcements.pointsUndone);
  }

  useUndoShortcut(handleUndoPoints);

  function stepOnce() {
    setGd((current) => {
      const next = advanceGd(current, points, params.learningRate);
      if (isGdFinished(next)) announceIfFinished(next);
      return next;
    });
  }

  function handleTogglePlay() {
    if (playing) {
      stopPlayback();
      setAnnouncement(content.announcements.paused);
      return;
    }
    if (prefersReducedMotion) {
      setAnnouncement(content.announcements.reducedMotionBlocked);
      return;
    }
    setPlaying(true);
    setAnnouncement(content.announcements.started);
  }

  const announceIfFinished = useCallback((state: GradientDescentState) => {
    if (state.diverged) {
      setAnnouncement(content.announcements.diverged);
    } else if (state.converged) {
      setAnnouncement(content.announcements.converged(state.iteration));
    } else if (state.iteration >= GRADIENT_DESCENT_MAX_ITERATIONS) {
      setAnnouncement(content.announcements.limitReached);
    }
  }, [content]);

  useEffect(() => {
    if (!playing) return;
    intervalRef.current = setInterval(() => {
      setGd((current) => {
        if (isGdFinished(current)) {
          stopPlayback();
          return current;
        }
        const next = advanceGd(current, points, params.learningRate);
        if (isGdFinished(next)) {
          stopPlayback();
          announceIfFinished(next);
        }
        return next;
      });
    }, STEP_INTERVAL_MS);
    return () => {
      if (intervalRef.current !== null) clearInterval(intervalRef.current);
    };
  }, [playing, points, params.learningRate, stopPlayback, announceIfFinished]);

  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handleChange = (event: MediaQueryListEvent | MediaQueryList) => {
      setPrefersReducedMotion(event.matches);
      if (event.matches && intervalRef.current !== null) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
        setPlaying(false);
      }
    };

    handleChange(mediaQuery);
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  function handleRunToConvergence() {
    stopPlayback();
    setGd((current) => {
      let state = current;
      while (!isGdFinished(state)) {
        state = advanceGd(state, points, params.learningRate);
      }
      announceIfFinished(state);
      return state;
    });
  }

  function handleResetGd() {
    stopPlayback();
    setGd(initialGdState(points));
    setAnnouncement(content.announcements.trainingReset);
  }

  const mse = meanSquaredError(points, gd.model);
  const r2 = rSquared(points, gd.model);
  const slopeDelta = olsModel.definedSlope ? Math.abs(gd.model.slope - olsModel.slope) : NaN;
  const interceptDelta = olsModel.definedSlope
    ? Math.abs(gd.model.intercept - olsModel.intercept)
    : NaN;

  const displayPoints = points.map((p, i) => ({ ...p, isOutlier: outlierFlags[i] ?? false }));
  const status = trainingStatus(gd, playing, hasPoints, content);
  const finished = isGdFinished(gd);
  const disabledReason = !hasPoints
    ? content.disabledReasons.noPoints
    : finished
      ? content.disabledReasons.finished(status.label.toLowerCase())
      : playing
        ? content.disabledReasons.playing
        : prefersReducedMotion
          ? content.disabledReasons.reducedMotion
          : content.disabledReasons.available;

  // Spacebar starts/pauses training, mirroring the "Iniciar"/"Pausar" button
  // — but only when focus isn't on a control that already gives Space a
  // meaning of its own (typing, activating a button/link). A slider is a
  // `type="range"` input, which Space does nothing to natively (only the
  // arrow keys move it), so it's deliberately not excluded here.
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.code !== "Space" || !hasPoints || finished) return;
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      const isRangeInput = tag === "INPUT" && (target as HTMLInputElement).type === "range";
      const consumesSpace =
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        tag === "BUTTON" ||
        tag === "A" ||
        (tag === "INPUT" && !isRangeInput) ||
        target?.isContentEditable;
      if (consumesSpace) return;

      event.preventDefault();
      handleTogglePlay();
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  });

  return (
    <div className="flex flex-col gap-16">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_340px]">
        <div className="flex flex-col gap-4">
          <h2 className="text-lg font-semibold tracking-tight text-foreground">
            {content.trainingHeading}
          </h2>
          <RegressionChart
            points={displayPoints}
            gdModel={gd.model}
            olsModel={{ slope: olsModel.slope, intercept: olsModel.intercept }}
            olsDefined={olsModel.definedSlope}
            lang={lang}
          />
          {!olsModel.definedSlope && (
            <p role="status" className="border border-danger/40 bg-surface p-3 text-sm text-danger">
              {content.zeroVarianceWarning}
            </p>
          )}
          <MetricsPanel
            title={content.metricsPanelTitle}
            metrics={[
              { label: content.metricLabels.slope, value: formatBoundedNumber(gd.model.slope) },
              { label: content.metricLabels.intercept, value: formatBoundedNumber(gd.model.intercept) },
              {
                label: content.metricLabels.mse,
                value: formatMse(mse),
              },
              {
                label: content.metricLabels.rSquared,
                value: formatBoundedNumber(r2),
                description: Number.isNaN(r2) ? content.rSquaredUndefinedDescription : undefined,
              },
              { label: content.metricLabels.iteration, value: `${gd.iteration} / ${GRADIENT_DESCENT_MAX_ITERATIONS}` },
              {
                label: content.metricLabels.slopeDelta,
                value: formatBoundedNumber(slopeDelta),
                description: content.slopeDeltaDescription,
              },
              {
                label: content.metricLabels.interceptDelta,
                value: formatBoundedNumber(interceptDelta),
              },
            ]}
          />
        </div>

        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-6 border border-border bg-surface p-5">
            <div>
              <h3 className="font-mono text-xs uppercase tracking-wide text-muted-foreground">
                {content.datasetGenerationTitle}
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">{content.datasetGenerationBody}</p>
            </div>

            <NumberField
              label={content.seedLabel}
              description={content.seedDescription}
              value={params.seed}
              min={SEED_MIN}
              max={SEED_MAX}
              step={1}
              onChange={(value) => handleParamChange({ seed: clamp(Math.round(value), SEED_MIN, SEED_MAX) })}
            />

            <SliderControl
              label={content.pointCountLabel}
              value={params.pointCount}
              min={POINT_COUNT_MIN}
              max={POINT_COUNT_MAX}
              step={1}
              onChange={(value) => handleParamChange({ pointCount: Math.round(value) })}
            />

            <SliderControl
              label={content.noiseLabel}
              description={content.noiseDescription}
              value={params.noise}
              min={NOISE_MIN}
              max={NOISE_MAX}
              step={0.1}
              formatValue={(value) => value.toFixed(1)}
              onChange={(value) => handleParamChange({ noise: value })}
            />

            <label className="flex items-center gap-2 text-sm text-foreground">
              <input
                type="checkbox"
                checked={params.outliers}
                onChange={(event) => handleParamChange({ outliers: event.target.checked })}
                className="h-4 w-4 border-border-strong"
              />
              {content.addOutliersLabel(OUTLIER_COUNT)}
            </label>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => regenerate(params)}
                className="border border-border-strong px-3 py-1.5 text-sm text-foreground hover:border-accent"
              >
                {content.regenerateButton}
              </button>
              <button
                type="button"
                onClick={handleNewSeed}
                className="border border-border-strong px-3 py-1.5 text-sm text-foreground hover:border-accent"
              >
                {content.newSeedButton}
              </button>
            </div>

            <div className="border-t border-border pt-4">
              <div className="mb-2 flex items-center justify-between gap-2">
                <h3 className="font-mono text-xs uppercase tracking-wide text-muted-foreground">
                  {content.editPointsHeading}
                </h3>
                <UndoButton onUndo={handleUndoPoints} canUndo={pointsUndo.canUndo} />
              </div>
              <PointsTable
                points={points}
                onChange={handlePointsChange}
                onCommit={handlePointsCommit}
                onCommittedChange={handlePointsCommittedChange}
                maxPoints={POINT_COUNT_MAX + OUTLIER_COUNT}
                lang={lang}
              />
              <p className="mt-2 text-xs text-muted-foreground">{content.undoShortcutHelp}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="@container flex flex-col gap-4 border-t border-border pt-10">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">
          {content.lossHeading}
        </h2>
        <div className="grid grid-cols-1 gap-6 @lg:grid-cols-[1fr_340px]">
          <LossChart lossHistory={gd.lossHistory} lang={lang} />

          <div className="flex flex-col gap-4 border border-border bg-surface p-5">
            <h3 className="font-mono text-xs uppercase tracking-wide text-muted-foreground">
              {content.gradientDescentHeading}
            </h3>
            <SliderControl
              label={content.learningRateLabel}
              value={params.learningRate}
              min={LEARNING_RATE_MIN}
              max={LEARNING_RATE_MAX}
              step={0.001}
              formatValue={(value) => value.toFixed(3)}
              onChange={(value) => handleParamChange({ learningRate: value })}
              helpText={content.learningRateHelp}
            />
            {/*
              Not a live region on purpose: during auto-play this updates every
              STEP_INTERVAL_MS (one per iteration), and role="status" would
              have a screen reader narrate every single iteration count
              non-stop for up to GRADIENT_DESCENT_MAX_ITERATIONS iterations.
              The meaningful, infrequent
              transitions (start, pause, converge, diverge, iteration limit)
              are already announced once each via the aria-live region below.
            */}
            <p className="border border-border bg-surface-raised p-3 text-sm text-foreground">
              {content.statusPrefix} <strong>{status.label}</strong>.{" "}
              <span className="text-muted-foreground">{status.detail}</span>
            </p>
            <p id="training-actions-help" className="text-xs text-muted-foreground">
              {disabledReason} {content.actionsHelpSuffix}
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleTogglePlay}
                disabled={!hasPoints || finished || prefersReducedMotion}
                aria-describedby="training-actions-help"
                aria-keyshortcuts="Space"
                title={
                  !hasPoints || finished || prefersReducedMotion ? disabledReason : undefined
                }
                className="border border-accent bg-accent px-3 py-1.5 text-sm text-accent-foreground disabled:cursor-not-allowed disabled:opacity-40"
              >
                {playing ? content.pauseButton : content.playButton}
              </button>
              <button
                type="button"
                onClick={stepOnce}
                disabled={!hasPoints || playing || finished}
                aria-describedby="training-actions-help"
                title={!hasPoints || playing || finished ? disabledReason : undefined}
                className="border border-border-strong px-3 py-1.5 text-sm text-foreground hover:border-accent disabled:cursor-not-allowed disabled:opacity-40"
              >
                {content.stepButton}
              </button>
              <button
                type="button"
                onClick={handleRunToConvergence}
                disabled={!hasPoints || playing || finished}
                aria-describedby="training-actions-help"
                title={!hasPoints || playing || finished ? disabledReason : undefined}
                className="border border-border-strong px-3 py-1.5 text-sm text-foreground hover:border-accent disabled:cursor-not-allowed disabled:opacity-40"
              >
                {content.runToConvergenceButton}
              </button>
              <button
                type="button"
                onClick={handleResetGd}
                className="border border-border-strong px-3 py-1.5 text-sm text-foreground hover:border-accent"
              >
                {content.resetTrainingButton}
              </button>
            </div>
            <p aria-live="polite" className="text-xs text-muted-foreground">
              {announcement}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
