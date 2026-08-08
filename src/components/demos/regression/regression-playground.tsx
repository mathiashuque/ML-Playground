"use client";

import { useEffect, useMemo, useRef, useState } from "react";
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
import { RegressionChart } from "./regression-chart";
import { LossChart } from "./loss-chart";
import { PointsTable } from "./points-table";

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
): { label: string; detail: string } {
  if (!hasPoints) {
    return { label: "Listo", detail: "Añade al menos un punto para entrenar." };
  }
  if (state.diverged) {
    return {
      label: "Límite numérico",
      detail: "El cálculo dejó de ser representable con un número finito.",
    };
  }
  if (state.converged) {
    return { label: "Convergencia", detail: `Alcanzada en la iteración ${state.iteration}.` };
  }
  if (state.iteration >= GRADIENT_DESCENT_MAX_ITERATIONS) {
    return {
      label: "Límite",
      detail: `Se alcanzaron ${GRADIENT_DESCENT_MAX_ITERATIONS} iteraciones sin convergencia.`,
    };
  }
  if (playing) {
    return {
      label: "Ejecutando",
      detail: `Iteración ${state.iteration} de ${GRADIENT_DESCENT_MAX_ITERATIONS}.`,
    };
  }
  if (state.iteration > 0) {
    return { label: "En pausa", detail: `Detenido en la iteración ${state.iteration}.` };
  }
  return { label: "Listo", detail: "El modelo parte con pendiente e intercepto iguales a cero." };
}

interface RegressionPlaygroundProps {
  initialParams: RegressionParams;
  initialDataset: RegressionDataset;
}

export function RegressionPlayground({ initialParams, initialDataset }: RegressionPlaygroundProps) {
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

  function stopPlayback() {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setPlaying(false);
  }

  function regenerate(next: RegressionParams) {
    stopPlayback();
    const { points: nextPoints, outlierFlags: nextFlags } = buildRegressionDataset(next);
    pointsUndo.reset({ points: nextPoints, outlierFlags: nextFlags });
    setGd(initialGdState(nextPoints));
    setAnnouncement("Dataset regenerado. Descenso de gradiente reiniciado.");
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
    setAnnouncement("Última edición de puntos deshecha.");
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
      setAnnouncement("Descenso de gradiente en pausa.");
      return;
    }
    if (prefersReducedMotion) {
      setAnnouncement(
        "La reproducción automática está desactivada por tu preferencia de movimiento reducido. Usa «Avanzar 1 iteración» o «Ejecutar hasta convergencia».",
      );
      return;
    }
    setPlaying(true);
    setAnnouncement("Descenso de gradiente iniciado.");
  }

  function announceIfFinished(state: GradientDescentState) {
    if (state.diverged) {
      setAnnouncement("El entrenamiento se detuvo porque el cálculo dejó de ser representable con un número finito.");
    } else if (state.converged) {
      setAnnouncement(`Convergencia alcanzada en la iteración ${state.iteration}.`);
    } else if (state.iteration >= GRADIENT_DESCENT_MAX_ITERATIONS) {
      setAnnouncement("Límite de iteraciones alcanzado sin convergencia.");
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
  }, [playing, points, params.learningRate]);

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
    setAnnouncement("Descenso de gradiente reiniciado.");
  }

  const mse = meanSquaredError(points, gd.model);
  const r2 = rSquared(points, gd.model);
  const slopeDelta = olsModel.definedSlope ? Math.abs(gd.model.slope - olsModel.slope) : NaN;
  const interceptDelta = olsModel.definedSlope
    ? Math.abs(gd.model.intercept - olsModel.intercept)
    : NaN;

  const displayPoints = points.map((p, i) => ({ ...p, isOutlier: outlierFlags[i] ?? false }));
  const status = trainingStatus(gd, playing, hasPoints);
  const finished = isGdFinished(gd);
  const disabledReason = !hasPoints
    ? "Añade al menos un punto para entrenar."
    : finished
      ? `El entrenamiento terminó con estado: ${status.label.toLowerCase()}. Reinícialo para continuar.`
      : playing
        ? "Pausa la reproducción automática para usar acciones manuales."
        : prefersReducedMotion
          ? "La reproducción automática está desactivada por la preferencia de movimiento reducido."
          : "Los controles de entrenamiento están disponibles.";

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
            Entrenamiento
          </h2>
          <RegressionChart
            points={displayPoints}
            gdModel={gd.model}
            olsModel={{ slope: olsModel.slope, intercept: olsModel.intercept }}
            olsDefined={olsModel.definedSlope}
          />
          {!olsModel.definedSlope && (
            <p role="status" className="border border-danger/40 bg-surface p-3 text-sm text-danger">
              La varianza de x es cero: todos los puntos comparten la misma coordenada x, así
              que no existe una única recta de mínimos cuadrados. Edita algún punto para que
              los valores de x difieran.
            </p>
          )}
          <MetricsPanel
            title="Métricas del modelo actual (descenso de gradiente)"
            metrics={[
              { label: "Pendiente", value: formatBoundedNumber(gd.model.slope) },
              { label: "Intercepto", value: formatBoundedNumber(gd.model.intercept) },
              {
                label: "MSE",
                value: formatMse(mse),
              },
              {
                label: "R²",
                value: formatBoundedNumber(r2),
                description: Number.isNaN(r2) ? "Indefinido: la varianza de y es cero." : undefined,
              },
              { label: "Iteración", value: `${gd.iteration} / ${GRADIENT_DESCENT_MAX_ITERATIONS}` },
              {
                label: "Δ pendiente vs. óptima",
                value: formatBoundedNumber(slopeDelta),
                description: "Diferencia absoluta respecto a la solución cerrada (mínimos cuadrados).",
              },
              {
                label: "Δ intercepto vs. óptima",
                value: formatBoundedNumber(interceptDelta),
              },
            ]}
          />
        </div>

        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-6 border border-border bg-surface p-5">
            <div>
              <h3 className="font-mono text-xs uppercase tracking-wide text-muted-foreground">
                Generación del dataset
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Cambiar estos controles genera un dataset sintético nuevo y reinicia el
                descenso de gradiente.
              </p>
            </div>

            <NumberField
              label="Seed"
              description="Semilla del generador determinista."
              value={params.seed}
              min={SEED_MIN}
              max={SEED_MAX}
              step={1}
              onChange={(value) => handleParamChange({ seed: clamp(Math.round(value), SEED_MIN, SEED_MAX) })}
            />

            <SliderControl
              label="Cantidad de puntos"
              value={params.pointCount}
              min={POINT_COUNT_MIN}
              max={POINT_COUNT_MAX}
              step={1}
              onChange={(value) => handleParamChange({ pointCount: Math.round(value) })}
            />

            <SliderControl
              label="Ruido"
              description="Desviación estándar del ruido gaussiano añadido a y."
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
              Añadir {OUTLIER_COUNT} outliers de ejemplo
            </label>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => regenerate(params)}
                className="border border-border-strong px-3 py-1.5 text-sm text-foreground hover:border-accent"
              >
                Reiniciar (misma seed)
              </button>
              <button
                type="button"
                onClick={handleNewSeed}
                className="border border-border-strong px-3 py-1.5 text-sm text-foreground hover:border-accent"
              >
                Nueva seed
              </button>
            </div>

            <div className="border-t border-border pt-4">
              <div className="mb-2 flex items-center justify-between gap-2">
                <h3 className="font-mono text-xs uppercase tracking-wide text-muted-foreground">
                  Editar puntos
                </h3>
                <UndoButton onUndo={handleUndoPoints} canUndo={pointsUndo.canUndo} />
              </div>
              <PointsTable
                points={points}
                onChange={handlePointsChange}
                onCommit={handlePointsCommit}
                onCommittedChange={handlePointsCommittedChange}
                maxPoints={POINT_COUNT_MAX + OUTLIER_COUNT}
              />
              <p className="mt-2 text-xs text-muted-foreground">
                Atajo: Ctrl/Cmd+Z deshace la última edición confirmada (si el foco no está en un campo de texto).
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="@container flex flex-col gap-4 border-t border-border pt-10">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">
          Pérdida
        </h2>
        <div className="grid grid-cols-1 gap-6 @lg:grid-cols-[1fr_340px]">
          <LossChart lossHistory={gd.lossHistory} />

          <div className="flex flex-col gap-4 border border-border bg-surface p-5">
            <h3 className="font-mono text-xs uppercase tracking-wide text-muted-foreground">
              Descenso de gradiente
            </h3>
            <SliderControl
              label="Learning rate"
              value={params.learningRate}
              min={LEARNING_RATE_MIN}
              max={LEARNING_RATE_MAX}
              step={0.001}
              formatValue={(value) => value.toFixed(3)}
              onChange={(value) => handleParamChange({ learningRate: value })}
              helpText="Muy alto puede divergir (la pérdida crece); muy bajo converge lentamente."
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
              Estado: <strong>{status.label}</strong>.{" "}
              <span className="text-muted-foreground">{status.detail}</span>
            </p>
            <p id="training-actions-help" className="text-xs text-muted-foreground">
              {disabledReason} Atajo: barra espaciadora inicia o pausa (si el foco no está en un campo o control de
              texto).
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
                {playing ? "Pausar" : "Iniciar"}
              </button>
              <button
                type="button"
                onClick={stepOnce}
                disabled={!hasPoints || playing || finished}
                aria-describedby="training-actions-help"
                title={!hasPoints || playing || finished ? disabledReason : undefined}
                className="border border-border-strong px-3 py-1.5 text-sm text-foreground hover:border-accent disabled:cursor-not-allowed disabled:opacity-40"
              >
                Avanzar 1 iteración
              </button>
              <button
                type="button"
                onClick={handleRunToConvergence}
                disabled={!hasPoints || playing || finished}
                aria-describedby="training-actions-help"
                title={!hasPoints || playing || finished ? disabledReason : undefined}
                className="border border-border-strong px-3 py-1.5 text-sm text-foreground hover:border-accent disabled:cursor-not-allowed disabled:opacity-40"
              >
                Ejecutar hasta convergencia
              </button>
              <button
                type="button"
                onClick={handleResetGd}
                className="border border-border-strong px-3 py-1.5 text-sm text-foreground hover:border-accent"
              >
                Reiniciar entrenamiento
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
