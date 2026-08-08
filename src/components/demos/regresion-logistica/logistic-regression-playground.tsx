"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { NumberField } from "@/components/ui/number-field";
import { SliderControl } from "@/components/ui/slider-control";
import { MetricsPanel } from "@/components/ui/metrics-panel";
import { buildLogisticRegressionDataset } from "@/lib/ml/logistic-regression-dataset";
import {
  DEFAULT_DECISION_THRESHOLD,
  GRADIENT_DESCENT_MAX_ITERATIONS,
  accuracyOf,
  confusionCountsOf,
  evaluateGradientDescentStep,
  logLoss,
  toOriginalSpaceModel,
  type LogisticModel,
} from "@/lib/ml/logistic-regression";
import { accuracy, f1Score, precision, recall } from "@/lib/ml/classification-metrics";
import { applyStandardScaler, fitStandardScaler, type StandardScaler } from "@/lib/ml/point";
import { formatNumber, formatPercent } from "@/lib/ml/format";
import type { LabeledPoint2D } from "@/lib/ml/point";
import {
  LEARNING_RATE_MAX,
  LEARNING_RATE_MIN,
  POINTS_PER_GROUP_MAX,
  POINTS_PER_GROUP_MIN,
  SEED_MAX,
  SEED_MIN,
  SPREAD_MAX,
  SPREAD_MIN,
  type LogisticRegressionParams,
} from "@/lib/params/logistic-regression-params";
import { clamp } from "@/lib/strict-number";
import type { Locale } from "@/i18n/config";
import { LogisticRegressionChart } from "./logistic-regression-chart";
import { LossChart } from "./loss-chart";
import { getLogisticRegressionContent } from "./content";

const STEP_INTERVAL_MS = 400;

interface GradientDescentState {
  model: LogisticModel;
  iteration: number;
  lossHistory: number[];
  converged: boolean;
  diverged: boolean;
}

function initialGdState(): GradientDescentState {
  const model = { weightX: 0, weightY: 0, bias: 0 };
  return { model, iteration: 0, lossHistory: [], converged: false, diverged: false };
}

/** True once the run is over — converged, diverged, or hit the iteration cap. */
function isGdFinished(state: GradientDescentState): boolean {
  return (
    state.converged || state.diverged || state.iteration >= GRADIENT_DESCENT_MAX_ITERATIONS
  );
}

/**
 * One gradient-descent step, shared by manual stepping, the play loop, and
 * "run to convergence" so divergence is only detected in one place. Training
 * always happens on `trainingPoints` (which may be the standardized copy of
 * the dataset when the "escalar features" toggle is on) — see
 * `LogisticRegressionPlayground` for how the resulting model is mapped back
 * to the original coordinate space for display.
 */
function advanceGd(
  current: GradientDescentState,
  trainingPoints: LabeledPoint2D[],
  learningRate: number,
): GradientDescentState {
  if (isGdFinished(current)) return current;

  const previousLoss =
    current.lossHistory.length > 0
      ? current.lossHistory[current.lossHistory.length - 1]
      : logLoss(trainingPoints, current.model);

  const step = evaluateGradientDescentStep(trainingPoints, current.model, previousLoss, learningRate);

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
  content: ReturnType<typeof getLogisticRegressionContent>,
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

interface LogisticRegressionPlaygroundProps {
  initialParams: LogisticRegressionParams;
  initialDataset: LabeledPoint2D[];
  lang: Locale;
}

export function LogisticRegressionPlayground({
  initialParams,
  initialDataset,
  lang,
}: LogisticRegressionPlaygroundProps) {
  const content = getLogisticRegressionContent(lang);
  const [params, setParams] = useState(initialParams);
  const [points, setPoints] = useState(initialDataset);
  const [gd, setGd] = useState<GradientDescentState>(initialGdState);
  const [playing, setPlaying] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const hasPoints = points.length > 0;

  const scaler: StandardScaler | null = useMemo(
    () => (params.scaled && hasPoints ? fitStandardScaler(points) : null),
    [params.scaled, points, hasPoints],
  );
  const trainingPoints: LabeledPoint2D[] = useMemo(
    () => (scaler ? points.map((point) => applyStandardScaler(point, scaler)) : points),
    [points, scaler],
  );
  // The model used for display always lives in the original (unscaled)
  // coordinate space, so the chart can plot it directly against `points`
  // regardless of whether training happened on standardized features.
  const displayModel = scaler ? toOriginalSpaceModel(gd.model, scaler) : gd.model;

  function stopPlayback() {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setPlaying(false);
  }

  function regenerate(next: LogisticRegressionParams) {
    stopPlayback();
    const nextPoints = buildLogisticRegressionDataset(next);
    setPoints(nextPoints);
    setGd(initialGdState());
    setAnnouncement(content.announcements.datasetRegenerated);
  }

  function handleParamChange(patch: Partial<LogisticRegressionParams>) {
    const next = { ...params, ...patch };
    setParams(next);
    if (patch.seed !== undefined || patch.pointsPerGroup !== undefined || patch.spread !== undefined) {
      regenerate(next);
    } else if (patch.scaled !== undefined) {
      // Scaling changes what "the model" means numerically (it's fit in a
      // different coordinate space), so the in-progress run is reset rather
      // than continued — continuing would silently mix gradients computed in
      // two different spaces.
      stopPlayback();
      setGd(initialGdState());
      setAnnouncement(content.announcements.scalingChanged);
    }
  }

  // False positive from the react-compiler lint rule below: threading the
  // locale-derived `content` object into functions also called during render
  // (trainingStatus, disabledReasons.*) makes it flag this Math.random call
  // as render-reachable, even though handleNewSeed is only ever invoked from
  // the "Nueva seed" button's onClick — same pattern as the documented false
  // positive in k-means-playground.tsx.
  function handleNewSeed() {
    // eslint-disable-next-line react-hooks/purity
    const nextSeed = Math.floor(Math.random() * (SEED_MAX - SEED_MIN + 1)) + SEED_MIN;
    handleParamChange({ seed: nextSeed });
  }

  function stepOnce() {
    setGd((current) => {
      const next = advanceGd(current, trainingPoints, params.learningRate);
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

  function announceIfFinished(state: GradientDescentState) {
    if (state.diverged) {
      setAnnouncement(content.announcements.diverged);
    } else if (state.converged) {
      setAnnouncement(content.announcements.converged(state.iteration));
    } else if (state.iteration >= GRADIENT_DESCENT_MAX_ITERATIONS) {
      setAnnouncement(content.announcements.limitReached);
    }
  }

  useEffect(() => {
    if (!playing) return;
    intervalRef.current = setInterval(() => {
      setGd((current) => {
        if (isGdFinished(current)) {
          stopPlayback();
          return current;
        }
        const next = advanceGd(current, trainingPoints, params.learningRate);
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
  }, [playing, trainingPoints, params.learningRate]);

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
        state = advanceGd(state, trainingPoints, params.learningRate);
      }
      announceIfFinished(state);
      return state;
    });
  }

  function handleResetGd() {
    stopPlayback();
    setGd(initialGdState());
    setAnnouncement(content.announcements.trainingReset);
  }

  const loss = trainingPoints.length > 0 ? logLoss(trainingPoints, gd.model) : NaN;
  const modelAccuracy = accuracyOf(points, displayModel);
  const counts = confusionCountsOf(points, displayModel);
  const precisionResult = precision(counts);
  const recallResult = recall(counts);
  const f1Result = f1Score(counts);
  const accuracyResult = accuracy(counts);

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

  // Spacebar starts/pauses training, mirroring "Iniciar"/"Pausar" — mirrors
  // the same pattern (and same exclusions) as the regression demo's
  // playground.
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
          <LogisticRegressionChart points={points} model={displayModel} threshold={DEFAULT_DECISION_THRESHOLD} lang={lang} />
          <MetricsPanel
            title={content.metricsPanelTitle}
            metrics={[
              { label: content.metricLabels.weightX, value: formatNumber(displayModel.weightX, 3) },
              { label: content.metricLabels.weightY, value: formatNumber(displayModel.weightY, 3) },
              { label: content.metricLabels.bias, value: formatNumber(displayModel.bias, 3) },
              { label: content.metricLabels.logLoss, value: formatNumber(loss, 4) },
              { label: content.metricLabels.iteration, value: `${gd.iteration} / ${GRADIENT_DESCENT_MAX_ITERATIONS}` },
              {
                label: content.metricLabels.accuracy,
                value: accuracyResult.defined ? formatPercent(accuracyResult.value) : content.undefinedValue,
                description: content.accuracyDescription(
                  String(DEFAULT_DECISION_THRESHOLD),
                  formatPercent(modelAccuracy),
                ),
              },
              {
                label: content.metricLabels.precision,
                value: precisionResult.defined ? formatPercent(precisionResult.value) : content.undefinedValue,
                description: precisionResult.defined ? undefined : content.noPositivePredictions,
              },
              {
                label: content.metricLabels.recall,
                value: recallResult.defined ? formatPercent(recallResult.value) : content.undefinedValue,
                description: recallResult.defined ? undefined : content.noActualPositives,
              },
              {
                label: content.metricLabels.f1,
                value: f1Result.defined ? formatPercent(f1Result.value) : content.undefinedValue,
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
              label={content.pointsPerGroupLabel}
              value={params.pointsPerGroup}
              min={POINTS_PER_GROUP_MIN}
              max={POINTS_PER_GROUP_MAX}
              step={1}
              onChange={(value) => handleParamChange({ pointsPerGroup: Math.round(value) })}
            />

            <SliderControl
              label={content.spreadLabel}
              description={content.spreadDescription}
              value={params.spread}
              min={SPREAD_MIN}
              max={SPREAD_MAX}
              step={0.1}
              formatValue={(value) => value.toFixed(1)}
              onChange={(value) => handleParamChange({ spread: value })}
            />

            <label className="flex items-center gap-2 text-sm text-foreground">
              <input
                type="checkbox"
                checked={params.scaled}
                onChange={(event) => handleParamChange({ scaled: event.target.checked })}
                className="h-4 w-4 border-border-strong"
              />
              {content.scaleCheckboxLabel}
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
              STEP_INTERVAL_MS, and role="status" would narrate every single
              iteration non-stop. The meaningful, infrequent transitions
              (start, pause, converge, diverge, iteration limit) are announced
              once each via the aria-live region below.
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
                title={!hasPoints || finished || prefersReducedMotion ? disabledReason : undefined}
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
