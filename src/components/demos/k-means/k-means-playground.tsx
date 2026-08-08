"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { NumberField } from "@/components/ui/number-field";
import { SliderControl } from "@/components/ui/slider-control";
import { MetricsPanel } from "@/components/ui/metrics-panel";
import { buildKMeansDataset } from "@/lib/ml/k-means-dataset";
import {
  CONVERGENCE_THRESHOLD,
  MAX_ELBOW_K_COUNT,
  MAX_ITERATIONS,
  assignPoints,
  computeElbowCurve,
  computeInertia,
  initializeCentroids,
  maxCentroidShift,
  runKMeansMultiStart,
  updateCentroids,
  type ElbowPoint,
  type InitMethod,
} from "@/lib/ml/k-means";
import type { Point2D } from "@/lib/ml/point";
import { formatNumber } from "@/lib/ml/format";
import {
  K_MAX,
  K_MIN,
  N_INIT_MAX,
  N_INIT_MIN,
  POINTS_PER_GROUP_MAX,
  POINTS_PER_GROUP_MIN,
  SEED_MAX,
  SEED_MIN,
  SPREAD_MAX,
  SPREAD_MIN,
  type DatasetPreset,
  type KMeansParams,
} from "@/lib/params/k-means-params";
import { clamp } from "@/lib/strict-number";
import type { Locale } from "@/i18n/config";
import { KMeansChart } from "./k-means-chart";
import { KMeansInertiaChart } from "./k-means-inertia-chart";
import { KMeansElbowChart } from "./k-means-elbow-chart";
import { getKMeansContent } from "./content";

const STEP_INTERVAL_MS = 600;

type HalfStep = "assign" | "update" | null;
type FinishReason = "converged" | "limit" | null;

interface NInitSummary {
  nInit: number;
  winningSeed: number;
  candidateFinalInertias: number[];
}

interface RunState {
  centroids: Point2D[];
  previousCentroids: Point2D[];
  assignments: number[];
  iteration: number;
  inertiaHistory: number[];
  lastHalfStep: HalfStep;
  lastResolvedEmptyClusters: number[];
  finished: FinishReason;
  /** Present only when `nInit > 1`: which of the `nInit` candidate seeds won and how the others compared. */
  nInitSummary: NInitSummary | null;
}

/**
 * When `nInit > 1`, runs every candidate to convergence up front (via
 * `runKMeansMultiStart`) purely to find which starting seed wins on final
 * inertia, then discards that pre-computed run: the interactive step-by-step
 * UI (`performHalfStep` and friends below) always replays the winning seed's
 * run from its initial centroids, exactly like the `nInit === 1` case, so
 * animation/step controls behave identically either way — only which seed
 * they start from changes. The redundant extra convergence pass is cheap at
 * this demo's scale (see `MAX_N_INIT`'s doc comment in `k-means.ts` for
 * measured numbers) and keeps this component from needing two different code
 * paths for stepping through a run.
 */
function createInitialRunState(points: Point2D[], k: number, seed: number, init: InitMethod, nInit: number): RunState {
  let effectiveSeed = seed;
  let nInitSummary: NInitSummary | null = null;

  if (nInit > 1) {
    const multiStart = runKMeansMultiStart(points, k, seed, init, nInit, MAX_ITERATIONS);
    effectiveSeed = multiStart.seed;
    nInitSummary = { nInit, winningSeed: multiStart.seed, candidateFinalInertias: multiStart.candidateFinalInertias };
  }

  const centroids = initializeCentroids(points, k, effectiveSeed, init);
  return {
    centroids,
    previousCentroids: centroids,
    assignments: [],
    iteration: 0,
    inertiaHistory: [],
    lastHalfStep: null,
    lastResolvedEmptyClusters: [],
    finished: null,
    nInitSummary,
  };
}

/**
 * One half-step of Lloyd's algorithm: alternates strictly between assigning
 * points to the current centroids and moving centroids to the mean of their
 * assignment, so the UI can render each phase on its own instead of jumping
 * straight from one full iteration to the next. See `k-means.ts` for the
 * underlying pure primitives this composes.
 */
function performHalfStep(state: RunState, points: Point2D[], k: number): RunState {
  if (state.finished) return state;

  if (state.lastHalfStep !== "assign") {
    const assignments = assignPoints(points, state.centroids);
    const inertia = computeInertia(points, state.centroids, assignments);
    return {
      ...state,
      assignments,
      lastHalfStep: "assign",
      inertiaHistory: [...state.inertiaHistory, inertia],
    };
  }

  const { centroids, resolvedEmptyClusters } = updateCentroids(points, state.assignments, state.centroids, k);
  const shift = maxCentroidShift(state.centroids, centroids);
  const iteration = state.iteration + 1;
  const converged = shift < CONVERGENCE_THRESHOLD;
  const hitLimit = !converged && iteration >= MAX_ITERATIONS;

  return {
    ...state,
    previousCentroids: state.centroids,
    centroids,
    lastHalfStep: "update",
    iteration,
    lastResolvedEmptyClusters: resolvedEmptyClusters,
    finished: converged ? "converged" : hitLimit ? "limit" : null,
  };
}

function stepFullIteration(state: RunState, points: Point2D[], k: number): RunState {
  return performHalfStep(performHalfStep(state, points, k), points, k);
}

function runToCompletion(state: RunState, points: Point2D[], k: number): RunState {
  let current = state;
  // Bounded by MAX_ITERATIONS full iterations (2 half-steps each) plus a
  // small margin — `performHalfStep` itself guarantees `finished` is set
  // within that many updates, this loop just can't run forever even if that
  // invariant were ever violated.
  for (let i = 0; i < 2 * MAX_ITERATIONS + 2 && !current.finished; i++) {
    current = performHalfStep(current, points, k);
  }
  return current;
}

function phaseStatus(
  state: RunState | null,
  playing: boolean,
  hasError: boolean,
  content: ReturnType<typeof getKMeansContent>,
): { label: string; detail: string } {
  const { phaseLabels: labels, phaseDetails: details } = content;
  if (hasError) {
    return { label: labels.recoverableError, detail: details.errorDetail };
  }
  if (!state) {
    return { label: labels.ready, detail: "" };
  }
  if (state.finished === "converged") {
    return {
      label: labels.converged,
      detail: details.convergedDetail(CONVERGENCE_THRESHOLD, state.iteration),
    };
  }
  if (state.finished === "limit") {
    return { label: labels.limitReached, detail: details.limitDetail(MAX_ITERATIONS) };
  }
  if (playing) {
    return state.lastHalfStep === "assign"
      ? { label: labels.updating, detail: details.updatingDetail }
      : { label: labels.assigning, detail: details.assigningDetail };
  }
  if (state.lastHalfStep !== null || state.iteration > 0) {
    return { label: labels.paused, detail: details.pausedDetail(state.iteration) };
  }
  return { label: labels.ready, detail: details.readyToStartDetail };
}

interface EducationalCase {
  label: string;
  description: string;
  params: KMeansParams;
}

function buildEducationalCases(content: ReturnType<typeof getKMeansContent>): EducationalCase[] {
  const { educationalCases: cases } = content;
  return [
    {
      ...cases.goodFit,
      params: { seed: 42, preset: "blobs", pointsPerGroup: 40, spread: 1.2, k: 3, init: "kmeans++", nInit: 1 },
    },
    {
      ...cases.poorFit,
      params: { seed: 42, preset: "circles", pointsPerGroup: 60, spread: 0.5, k: 2, init: "kmeans++", nInit: 1 },
    },
    {
      ...cases.outlierSensitivity,
      params: { seed: 42, preset: "outliers", pointsPerGroup: 40, spread: 1.2, k: 3, init: "kmeans++", nInit: 1 },
    },
    {
      ...cases.initSensitivity,
      params: { seed: 7, preset: "blobs", pointsPerGroup: 40, spread: 1.6, k: 3, init: "random", nInit: 1 },
    },
    {
      ...cases.nInitFixesInit,
      params: { seed: 7, preset: "blobs", pointsPerGroup: 40, spread: 1.6, k: 3, init: "random", nInit: 8 },
    },
  ];
}

interface KMeansPlaygroundProps {
  initialParams: KMeansParams;
  initialTraining: Point2D[];
  lang: Locale;
}

export function KMeansPlayground({ initialParams, initialTraining, lang }: KMeansPlaygroundProps) {
  const content = getKMeansContent(lang);
  const EDUCATIONAL_CASES = useMemo(() => buildEducationalCases(content), [content]);
  const [params, setParams] = useState(initialParams);
  const [training, setTraining] = useState<Point2D[]>(initialTraining);
  const [playing, setPlaying] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const hasError = training.length === 0 || params.k > training.length;

  const initialHasError = initialTraining.length === 0 || initialParams.k > initialTraining.length;
  const [run, setRun] = useState<RunState | null>(() =>
    initialHasError
      ? null
      : createInitialRunState(
          initialTraining,
          initialParams.k,
          initialParams.seed,
          initialParams.init,
          initialParams.nInit,
        ),
  );

  function stopPlayback() {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setPlaying(false);
  }

  function resetRun(nextTraining: Point2D[], nextParams: KMeansParams, message: string) {
    stopPlayback();
    const nextHasError = nextTraining.length === 0 || nextParams.k > nextTraining.length;
    setRun(
      nextHasError
        ? null
        : createInitialRunState(nextTraining, nextParams.k, nextParams.seed, nextParams.init, nextParams.nInit),
    );
    setAnnouncement(message);
  }

  function handleParamChange(patch: Partial<KMeansParams>, message?: string) {
    const next = { ...params, ...patch };
    setParams(next);

    const datasetKeys: (keyof KMeansParams)[] = ["seed", "preset", "pointsPerGroup", "spread"];
    const nextTraining = datasetKeys.some((key) => key in patch) ? buildKMeansDataset(next) : training;
    if (nextTraining !== training) setTraining(nextTraining);
    resetRun(nextTraining, next, message ?? content.configUpdatedAnnouncement);
  }

  // False positive from the react-compiler lint rule below: it flags the
  // Math.random call as render-reachable only because `stopPlayback` (which
  // reads `intervalRef.current`) and this function both flow through
  // `handleParamChange`, and the "Casos educativos" list further down also
  // dispatches into that same function from a `.map()`. handleNewSeed is
  // only ever invoked from the "Nueva seed" button's onClick — the same
  // pattern as knn-playground.tsx / decision-tree-playground.tsx /
  // regression-playground.tsx, none of which combine a ref-based timer with
  // a `.map()`-dispatched handler and so don't trip this heuristic.
  function handleNewSeed() {
    // eslint-disable-next-line react-hooks/purity
    const nextSeed = Math.floor(Math.random() * (SEED_MAX - SEED_MIN + 1)) + SEED_MIN;
    handleParamChange({ seed: nextSeed });
  }

  function handleReset() {
    resetRun(training, params, content.runResetAnnouncement);
  }

  function applyEducationalCase(educationalCase: EducationalCase) {
    handleParamChange(educationalCase.params, content.educationalCaseAppliedAnnouncement(educationalCase.label));
  }

  function announceIfFinished(state: RunState) {
    if (state.finished === "converged") {
      setAnnouncement(content.convergedAnnouncement(state.iteration));
    } else if (state.finished === "limit") {
      setAnnouncement(content.limitReachedAnnouncement);
    }
  }

  function stepHalf() {
    setRun((current) => {
      if (!current) return current;
      const next = performHalfStep(current, training, params.k);
      if (next.finished) announceIfFinished(next);
      return next;
    });
  }

  function stepIteration() {
    setRun((current) => {
      if (!current) return current;
      const next = stepFullIteration(current, training, params.k);
      if (next.finished) announceIfFinished(next);
      return next;
    });
  }

  function handleRunToCompletion() {
    stopPlayback();
    setRun((current) => {
      if (!current) return current;
      const next = runToCompletion(current, training, params.k);
      announceIfFinished(next);
      return next;
    });
  }

  function handleTogglePlay() {
    if (playing) {
      stopPlayback();
      setAnnouncement(content.pausedAnnouncement);
      return;
    }
    if (prefersReducedMotion) {
      setAnnouncement(content.reducedMotionBlockedAnnouncement);
      return;
    }
    setPlaying(true);
    setAnnouncement(content.startedAnnouncement);
  }

  useEffect(() => {
    if (!playing) return;
    intervalRef.current = setInterval(() => {
      setRun((current) => {
        if (!current || current.finished) {
          stopPlayback();
          return current;
        }
        const next = performHalfStep(current, training, params.k);
        if (next.finished) {
          stopPlayback();
          announceIfFinished(next);
        }
        return next;
      });
    }, STEP_INTERVAL_MS);
    return () => {
      if (intervalRef.current !== null) clearInterval(intervalRef.current);
    };
  }, [playing, training, params.k]);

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

  const status = phaseStatus(run, playing, hasError, content);
  const finished = run?.finished ?? null;
  const disabledReason = hasError
    ? content.disabledReasons.error
    : finished
      ? content.disabledReasons.finished(status.label.toLowerCase())
      : playing
        ? content.disabledReasons.playing
        : prefersReducedMotion
          ? content.disabledReasons.reducedMotion
          : content.disabledReasons.available;

  const lastInertia = run && run.inertiaHistory.length > 0 ? run.inertiaHistory[run.inertiaHistory.length - 1] : null;
  const firstInertia = run && run.inertiaHistory.length > 0 ? run.inertiaHistory[0] : null;

  // Elbow method: final inertia across every reachable k (K_MIN..K_MAX,
  // never more than MAX_ELBOW_K_COUNT — see k-means.ts), on the same
  // dataset/seed/init/n_init the main run uses, recomputed whenever any of
  // those change. Independent of `hasError` (which only reflects the
  // currently selected k) — the elbow sweep only needs at least one point.
  const elbowCurve: ElbowPoint[] | null = useMemo(() => {
    if (training.length === 0) return null;
    const kMax = Math.min(K_MAX, K_MIN + MAX_ELBOW_K_COUNT - 1);
    const kValues = Array.from({ length: kMax - K_MIN + 1 }, (_, i) => K_MIN + i);
    return computeElbowCurve(training, kValues, params.seed, params.init, params.nInit, MAX_ITERATIONS);
  }, [training, params.seed, params.init, params.nInit]);

  // Spacebar starts/pauses playback, mirroring the "Iniciar"/"Pausar" button
  // — but only when focus isn't on a control that already gives Space a
  // meaning of its own (typing, activating a button/link). A slider is a
  // `type="range"` input, which Space does nothing to natively (only the
  // arrow keys move it), so it's deliberately not excluded here.
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.code !== "Space" || hasError || finished) return;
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
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px]">
        <div className="flex flex-col gap-4">
          <h2 className="text-lg font-semibold tracking-tight text-foreground">
            {content.trainingHeading}
          </h2>
          {hasError ? (
            <p role="alert" className="border border-danger/40 bg-surface p-4 text-sm text-danger">
              {content.errorMessage(params.k, training.length)}
            </p>
          ) : (
            run && (
              <>
                <KMeansChart
                  points={training}
                  assignments={run.assignments}
                  centroids={run.centroids}
                  previousCentroids={run.previousCentroids}
                  k={params.k}
                  lang={lang}
                />
                {run.lastHalfStep === "update" && run.lastResolvedEmptyClusters.length > 0 && (
                  <p role="status" className="border border-border bg-surface p-3 text-sm text-foreground">
                    {content.emptyClusterMessage(
                      run.lastResolvedEmptyClusters.map((index) => `C${index}`).join(", "),
                    )}
                  </p>
                )}
                <MetricsPanel
                  title={content.runStateTitle}
                  metrics={[
                    { label: content.metricLabels.phase, value: status.label, description: status.detail || undefined },
                    { label: content.metricLabels.iteration, value: `${run.iteration} / ${MAX_ITERATIONS}` },
                    {
                      label: content.metricLabels.currentInertia,
                      value: lastInertia === null ? "—" : formatNumber(lastInertia, 3),
                      description:
                        firstInertia !== null && lastInertia !== null && run.inertiaHistory.length > 1
                          ? content.startingFromLabel(formatNumber(firstInertia, 3))
                          : undefined,
                    },
                    ...(run.nInitSummary
                      ? [
                          {
                            label: content.metricLabels.nInit,
                            value: content.nInitValueLabel(run.nInitSummary.nInit),
                            description: content.nInitDescription(
                              run.nInitSummary.candidateFinalInertias.map((value) => formatNumber(value, 2)).join(", "),
                              run.nInitSummary.winningSeed,
                            ),
                          },
                        ]
                      : []),
                  ]}
                />
              </>
            )
          )}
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

          <div className="flex flex-col gap-1.5">
            <label htmlFor="kmeans-preset" className="text-sm font-medium text-foreground">
              {content.datasetLabel}
            </label>
            <select
              id="kmeans-preset"
              value={params.preset}
              onChange={(event) => handleParamChange({ preset: event.target.value as DatasetPreset })}
              className="border border-border-strong bg-surface px-3 py-2 text-sm text-foreground"
            >
              <option value="blobs">{content.datasetOptions.blobs}</option>
              <option value="circles">{content.datasetOptions.circles}</option>
              <option value="outliers">{content.datasetOptions.outliers}</option>
            </select>
          </div>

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

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleNewSeed}
              className="border border-border-strong px-3 py-1.5 text-sm text-foreground hover:border-accent"
            >
              {content.newSeedButton}
            </button>
          </div>

          <div className="border-t border-border pt-4">
            <h3 className="mb-2 font-mono text-xs uppercase tracking-wide text-muted-foreground">{content.kMeansHeading}</h3>
            <SliderControl
              label={content.kLabel}
              description={content.kDescription}
              value={params.k}
              min={K_MIN}
              max={K_MAX}
              step={1}
              onChange={(value) => handleParamChange({ k: Math.round(value) })}
            />

            <fieldset className="mt-3 flex flex-col gap-1.5">
              <legend className="text-sm font-medium text-foreground">{content.initLegend}</legend>
              {(["random", "kmeans++"] as InitMethod[]).map((method) => (
                <label key={method} className="flex items-center gap-2 text-sm text-foreground">
                  <input
                    type="radio"
                    name="kmeans-init"
                    value={method}
                    checked={params.init === method}
                    onChange={() => handleParamChange({ init: method })}
                    className="h-4 w-4 border-border-strong"
                  />
                  {method === "random" ? content.initRandom : content.initKmeansPlusPlus}
                </label>
              ))}
            </fieldset>

            <div className="mt-3">
              <SliderControl
                label={content.nInitLabel}
                description={content.nInitDescriptionSlider}
                value={params.nInit}
                min={N_INIT_MIN}
                max={N_INIT_MAX}
                step={1}
                onChange={(value) => handleParamChange({ nInit: Math.round(value) })}
              />
            </div>
          </div>
        </div>

          <div className="flex flex-col gap-4 border border-border bg-surface p-5">
            <h3 className="font-mono text-xs uppercase tracking-wide text-muted-foreground">
              {content.educationalCasesHeading}
            </h3>
            <ul className="flex flex-col gap-2">
              {EDUCATIONAL_CASES.map((educationalCase) => (
                <li key={educationalCase.label}>
                  <button
                    type="button"
                    onClick={() => applyEducationalCase(educationalCase)}
                    className="w-full border border-border-strong px-3 py-2 text-left text-xs hover:border-accent"
                  >
                    <span className="block font-medium text-foreground">{educationalCase.label}</span>
                    <span className="mt-0.5 block text-muted-foreground">{educationalCase.description}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="@container flex flex-col gap-4 border-t border-border pt-10">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">
          {content.inertiaHeading}
        </h2>
        <div className="grid grid-cols-1 gap-6 @lg:grid-cols-[1fr_340px]">
          {run ? (
            <KMeansInertiaChart inertiaHistory={run.inertiaHistory} lang={lang} />
          ) : (
            <p className="border border-dashed border-border-strong bg-surface p-4 text-sm text-muted-foreground">
              {content.noActiveRunMessage}
            </p>
          )}

          <div className="flex flex-col gap-4 border border-border bg-surface p-5">
            <h3 className="font-mono text-xs uppercase tracking-wide text-muted-foreground">{content.runHeading}</h3>
            {/*
              Not a live region on purpose: during auto-play this updates every
              STEP_INTERVAL_MS (assign/update half-steps), and role="status"
              would have a screen reader narrate every single transition
              non-stop for the whole run. The meaningful, infrequent
              transitions (start, pause, converge, iteration limit) are
              already announced once each via the aria-live region below.
            */}
            <p className="border border-border bg-surface-raised p-3 text-sm text-foreground">
              {content.statusPrefix} <strong>{status.label}</strong>. <span className="text-muted-foreground">{status.detail}</span>
            </p>
            <p id="run-actions-help" className="text-xs text-muted-foreground">
              {disabledReason} {content.actionsHelpSuffix}
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleTogglePlay}
                disabled={hasError || !!finished || (!playing && prefersReducedMotion)}
                aria-describedby="run-actions-help"
                aria-keyshortcuts="Space"
                title={hasError || finished || prefersReducedMotion ? disabledReason : undefined}
                className="border border-accent bg-accent px-3 py-1.5 text-sm text-accent-foreground disabled:cursor-not-allowed disabled:opacity-40"
              >
                {playing ? content.pauseButton : content.playButton}
              </button>
              <button
                type="button"
                onClick={stepHalf}
                disabled={hasError || playing || !!finished}
                aria-describedby="run-actions-help"
                title={hasError || playing || finished ? disabledReason : undefined}
                className="border border-border-strong px-3 py-1.5 text-sm text-foreground hover:border-accent disabled:cursor-not-allowed disabled:opacity-40"
              >
                {content.stepHalfButton}
              </button>
              <button
                type="button"
                onClick={stepIteration}
                disabled={hasError || playing || !!finished}
                aria-describedby="run-actions-help"
                title={hasError || playing || finished ? disabledReason : undefined}
                className="border border-border-strong px-3 py-1.5 text-sm text-foreground hover:border-accent disabled:cursor-not-allowed disabled:opacity-40"
              >
                {content.stepIterationButton}
              </button>
              <button
                type="button"
                onClick={handleRunToCompletion}
                disabled={hasError || playing || !!finished}
                aria-describedby="run-actions-help"
                title={hasError || playing || finished ? disabledReason : undefined}
                className="border border-border-strong px-3 py-1.5 text-sm text-foreground hover:border-accent disabled:cursor-not-allowed disabled:opacity-40"
              >
                {content.runToCompletionButton}
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="border border-border-strong px-3 py-1.5 text-sm text-foreground hover:border-accent"
              >
                {content.resetButton}
              </button>
            </div>
            <p aria-live="polite" className="text-xs text-muted-foreground">
              {announcement}
            </p>
          </div>
        </div>
      </div>

      {elbowCurve && (
        <div className="flex flex-col gap-4 border-t border-border pt-10">
          <h2 className="text-lg font-semibold tracking-tight text-foreground">
            {content.chooseKHeading}
          </h2>
          <KMeansElbowChart curve={elbowCurve} currentK={params.k} lang={lang} />
        </div>
      )}
    </div>
  );
}
