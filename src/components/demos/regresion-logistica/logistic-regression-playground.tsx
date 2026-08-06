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
  serializeLogisticRegressionParams,
  type LogisticRegressionParams,
} from "@/lib/params/logistic-regression-params";
import { clamp } from "@/lib/strict-number";
import { LogisticRegressionChart } from "./logistic-regression-chart";
import { LossChart } from "./loss-chart";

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
): { label: string; detail: string } {
  if (!hasPoints) {
    return { label: "Listo", detail: "No hay puntos de entrenamiento." };
  }
  if (state.diverged) {
    return { label: "Divergencia", detail: "El modelo o la pérdida dejó de ser finito." };
  }
  if (state.converged) {
    return { label: "Convergencia", detail: `Alcanzada en la iteración ${state.iteration}.` };
  }
  if (state.iteration >= GRADIENT_DESCENT_MAX_ITERATIONS) {
    return { label: "Límite", detail: `Se alcanzaron ${GRADIENT_DESCENT_MAX_ITERATIONS} iteraciones sin convergencia.` };
  }
  if (playing) {
    return { label: "Ejecutando", detail: `Iteración ${state.iteration} de ${GRADIENT_DESCENT_MAX_ITERATIONS}.` };
  }
  if (state.iteration > 0) {
    return { label: "En pausa", detail: `Detenido en la iteración ${state.iteration}.` };
  }
  return { label: "Listo", detail: "El modelo parte con pesos e intercepto iguales a cero." };
}

interface LogisticRegressionPlaygroundProps {
  initialParams: LogisticRegressionParams;
  initialDataset: LabeledPoint2D[];
}

export function LogisticRegressionPlayground({
  initialParams,
  initialDataset,
}: LogisticRegressionPlaygroundProps) {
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
    setAnnouncement("Dataset regenerado. Descenso de gradiente reiniciado.");
  }

  function updateUrl(next: Partial<LogisticRegressionParams>) {
    const query = serializeLogisticRegressionParams(new URLSearchParams(window.location.search), next);
    window.history.replaceState(null, "", query);
  }

  function handleParamChange(patch: Partial<LogisticRegressionParams>) {
    const next = { ...params, ...patch };
    setParams(next);
    updateUrl(patch);
    if (patch.seed !== undefined || patch.pointsPerGroup !== undefined || patch.spread !== undefined) {
      regenerate(next);
    } else if (patch.scaled !== undefined) {
      // Scaling changes what "the model" means numerically (it's fit in a
      // different coordinate space), so the in-progress run is reset rather
      // than continued — continuing would silently mix gradients computed in
      // two different spaces.
      stopPlayback();
      setGd(initialGdState());
      setAnnouncement("Escalado de features cambiado. Descenso de gradiente reiniciado.");
    }
  }

  function handleNewSeed() {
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
      setAnnouncement(
        "El descenso de gradiente diverge con este learning rate. Bájalo y reinicia el entrenamiento.",
      );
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
    setAnnouncement("Descenso de gradiente reiniciado.");
  }

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setAnnouncement("Enlace copiado al portapapeles.");
    } catch {
      setAnnouncement("No se pudo copiar el enlace. Cópialo manualmente desde la barra de direcciones.");
    }
  }

  const loss = trainingPoints.length > 0 ? logLoss(trainingPoints, gd.model) : NaN;
  const modelAccuracy = accuracyOf(points, displayModel);
  const counts = confusionCountsOf(points, displayModel);
  const precisionResult = precision(counts);
  const recallResult = recall(counts);
  const f1Result = f1Score(counts);
  const accuracyResult = accuracy(counts);

  const status = trainingStatus(gd, playing, hasPoints);
  const finished = isGdFinished(gd);
  const disabledReason = !hasPoints
    ? "No hay puntos de entrenamiento."
    : finished
      ? `El entrenamiento terminó con estado: ${status.label.toLowerCase()}. Reinícialo para continuar.`
      : playing
        ? "Pausa la reproducción automática para usar acciones manuales."
        : prefersReducedMotion
          ? "La reproducción automática está desactivada por la preferencia de movimiento reducido."
          : "Los controles de entrenamiento están disponibles.";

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
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_340px]">
      <div className="flex flex-col gap-6">
        <LogisticRegressionChart points={points} model={displayModel} threshold={DEFAULT_DECISION_THRESHOLD} />
        <LossChart lossHistory={gd.lossHistory} />
        <MetricsPanel
          title="Métricas del modelo actual (descenso de gradiente)"
          metrics={[
            { label: "Peso x", value: formatNumber(displayModel.weightX, 3) },
            { label: "Peso y", value: formatNumber(displayModel.weightY, 3) },
            { label: "Intercepto", value: formatNumber(displayModel.bias, 3) },
            { label: "Log-loss", value: formatNumber(loss, 4) },
            { label: "Iteración", value: `${gd.iteration} / ${GRADIENT_DESCENT_MAX_ITERATIONS}` },
            {
              label: "Accuracy",
              value: accuracyResult.defined ? formatPercent(accuracyResult.value) : "indefinido",
              description: `Umbral de decisión: ${DEFAULT_DECISION_THRESHOLD}. Verificación cruzada: ${formatPercent(modelAccuracy)}.`,
            },
            {
              label: "Precisión",
              value: precisionResult.defined ? formatPercent(precisionResult.value) : "indefinido",
              description: precisionResult.defined ? undefined : "Sin predicciones positivas.",
            },
            {
              label: "Recall",
              value: recallResult.defined ? formatPercent(recallResult.value) : "indefinido",
              description: recallResult.defined ? undefined : "Sin positivos reales.",
            },
            {
              label: "F1",
              value: f1Result.defined ? formatPercent(f1Result.value) : "indefinido",
            },
          ]}
        />
      </div>

      <div className="flex flex-col gap-6 border border-border bg-surface p-5">
        <div>
          <h3 className="font-mono text-xs uppercase tracking-wide text-muted-foreground">
            Generación del dataset
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Dos manchas gaussianas (clase 0 y clase 1). Cambiar estos controles genera un
            dataset nuevo y reinicia el descenso de gradiente. Los parámetros se sincronizan
            con la URL.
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
          label="Puntos por clase"
          value={params.pointsPerGroup}
          min={POINTS_PER_GROUP_MIN}
          max={POINTS_PER_GROUP_MAX}
          step={1}
          onChange={(value) => handleParamChange({ pointsPerGroup: Math.round(value) })}
        />

        <SliderControl
          label="Dispersión"
          description="Desviación estándar de cada mancha. Baja: casi separable linealmente. Alta: clases solapadas."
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
          Escalar features (z-score) antes de entrenar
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
          <h3 className="mb-2 font-mono text-xs uppercase tracking-wide text-muted-foreground">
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
            helpText="Muy alto puede divergir (la pérdida crece o los pesos se vuelven no finitos); muy bajo converge lentamente."
          />
          {/*
            Not a live region on purpose: during auto-play this updates every
            STEP_INTERVAL_MS, and role="status" would narrate every single
            iteration non-stop. The meaningful, infrequent transitions
            (start, pause, converge, diverge, iteration limit) are announced
            once each via the aria-live region below.
          */}
          <p className="mt-3 border border-border bg-surface-raised p-3 text-sm text-foreground">
            Estado: <strong>{status.label}</strong>.{" "}
            <span className="text-muted-foreground">{status.detail}</span>
          </p>
          <p id="training-actions-help" className="mt-2 text-xs text-muted-foreground">
            {disabledReason} Atajo: barra espaciadora inicia o pausa (si el foco no está en un
            campo o control de texto).
          </p>
          <div className="mt-3 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleTogglePlay}
              disabled={!hasPoints || finished || prefersReducedMotion}
              aria-describedby="training-actions-help"
              aria-keyshortcuts="Space"
              title={!hasPoints || finished || prefersReducedMotion ? disabledReason : undefined}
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
        </div>

        <button
          type="button"
          onClick={handleCopyLink}
          className="border border-accent bg-accent px-3 py-1.5 text-sm text-accent-foreground"
        >
          Copiar enlace compartible
        </button>
        <p className="text-xs leading-relaxed text-muted-foreground">
          El enlace reproduce el dataset generado y todos sus parámetros: esta demo no tiene
          edición manual de puntos, así que un enlace compartido siempre reproduce exactamente
          el mismo experimento.
        </p>

        <p aria-live="polite" className="text-xs text-muted-foreground">
          {announcement}
        </p>
      </div>
    </div>
  );
}
