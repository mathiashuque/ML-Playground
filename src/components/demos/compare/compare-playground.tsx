"use client";

import { useMemo, useState } from "react";
import { NumberField } from "@/components/ui/number-field";
import { SliderControl } from "@/components/ui/slider-control";
import { MetricsPanel } from "@/components/ui/metrics-panel";
import { buildCompareDataset } from "@/lib/ml/compare-dataset";
import { computeDecisionBoundaryGrid, prepareClassifier } from "@/lib/ml/knn";
import { buildDecisionTree, computeLeafRegions, evaluateAccuracy, predict } from "@/lib/ml/decision-tree";
import type { DistanceMetric, LabeledPoint2D } from "@/lib/ml/point";
import { formatPercent } from "@/lib/ml/format";
import { computeDomain } from "@/lib/viz/scale";
import {
  DEFAULT_QUERY_X,
  DEFAULT_QUERY_Y,
  K_MAX,
  K_MIN,
  MAX_DEPTH_MAX,
  MAX_DEPTH_MIN,
  MIN_SAMPLES_SPLIT_MAX,
  MIN_SAMPLES_SPLIT_MIN,
  POINTS_PER_GROUP_MAX,
  POINTS_PER_GROUP_MIN,
  QUERY_MAX,
  QUERY_MIN,
  SEED_MAX,
  SEED_MIN,
  SPREAD_MAX,
  SPREAD_MIN,
  serializeCompareParams,
  type CompareDatasetPreset,
  type CompareParams,
} from "@/lib/params/compare-params";
import { clamp } from "@/lib/strict-number";
import { KnnChart } from "@/components/demos/knn/knn-chart";
import { DecisionTreeChart } from "@/components/demos/decision-tree/decision-tree-chart";

const BOUNDARY_RESOLUTION = 40;

interface ComparePlaygroundProps {
  initialParams: CompareParams;
  initialTraining: LabeledPoint2D[];
}

export function ComparePlayground({ initialParams, initialTraining }: ComparePlaygroundProps) {
  const [params, setParams] = useState(initialParams);
  const [training, setTraining] = useState<LabeledPoint2D[]>(initialTraining);
  const [announcement, setAnnouncement] = useState("");

  function updateUrl(next: Partial<CompareParams>) {
    const query = serializeCompareParams(new URLSearchParams(window.location.search), next);
    window.history.replaceState(null, "", query);
  }

  function handleParamChange(patch: Partial<CompareParams>, message?: string) {
    const next = { ...params, ...patch };
    setParams(next);
    updateUrl(patch);

    const datasetKeys: (keyof CompareParams)[] = ["seed", "preset", "pointsPerGroup", "spread"];
    if (datasetKeys.some((key) => key in patch)) {
      setTraining(buildCompareDataset(next));
      setAnnouncement(message ?? "Dataset compartido regenerado.");
    }
  }

  function handleNewSeed() {
    const nextSeed = Math.floor(Math.random() * (SEED_MAX - SEED_MIN + 1)) + SEED_MIN;
    handleParamChange({ seed: nextSeed });
  }

  function handleResetQuery() {
    handleParamChange({ queryX: DEFAULT_QUERY_X, queryY: DEFAULT_QUERY_Y });
    setAnnouncement("Punto de consulta restablecido.");
  }

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setAnnouncement("Enlace copiado al portapapeles.");
    } catch {
      setAnnouncement("No se pudo copiar el enlace. Cópialo manualmente desde la barra de direcciones.");
    }
  }

  const query = useMemo(() => ({ x: params.queryX, y: params.queryY }), [params.queryX, params.queryY]);

  const domain = useMemo(
    () => ({
      x: computeDomain([...training.map((p) => p.x), query.x]),
      y: computeDomain([...training.map((p) => p.y), query.y]),
    }),
    [training, query],
  );

  const knnClassifier = useMemo(
    () => prepareClassifier(training, params.knnK, params.knnMetric, params.knnScaled),
    [training, params.knnK, params.knnMetric, params.knnScaled],
  );
  const knnResult = useMemo(() => knnClassifier.classify(query), [knnClassifier, query]);
  const knnBoundaryCells = useMemo(
    () =>
      computeDecisionBoundaryGrid(
        training,
        params.knnK,
        params.knnMetric,
        params.knnScaled,
        [domain.x.min, domain.x.max],
        [domain.y.min, domain.y.max],
        BOUNDARY_RESOLUTION,
      ),
    [training, params.knnK, params.knnMetric, params.knnScaled, domain],
  );

  const tree = useMemo(
    () => buildDecisionTree(training, { maxDepth: params.treeMaxDepth, minSamplesSplit: params.treeMinSamplesSplit }),
    [training, params.treeMaxDepth, params.treeMinSamplesSplit],
  );
  const treePrediction = useMemo(() => predict(tree, query), [tree, query]);
  const treeRegions = useMemo(
    () => computeLeafRegions(tree, [domain.x.min, domain.x.max], [domain.y.min, domain.y.max]),
    [tree, domain],
  );
  const treeAccuracy = useMemo(() => evaluateAccuracy(tree, training), [tree, training]);

  const agree = knnResult.predictedLabel === treePrediction.predictedLabel;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px]">
      <div className="flex flex-col gap-6">
        <MetricsPanel
          title="Mismo dataset, dos algoritmos"
          metrics={[
            {
              label: "Predicción KNN",
              value: `Clase ${knnResult.predictedLabel}`,
            },
            {
              label: "Predicción árbol",
              value: `Clase ${treePrediction.predictedLabel}`,
            },
            {
              label: "Coinciden",
              value: agree ? "Sí" : "No",
              description: "Si difieren, es por cómo cada algoritmo traza la frontera, no por datos distintos.",
            },
          ]}
        />

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <h3 className="mb-2 font-mono text-xs uppercase tracking-wide text-muted-foreground">
              KNN (k={params.knnK})
            </h3>
            <KnnChart
              training={training}
              query={query}
              neighbors={knnResult.neighbors}
              boundaryCells={knnBoundaryCells}
              boundaryResolution={BOUNDARY_RESOLUTION}
              predictedLabel={knnResult.predictedLabel}
              k={params.knnK}
            />
          </div>
          <div>
            <h3 className="mb-2 font-mono text-xs uppercase tracking-wide text-muted-foreground">
              Árbol de decisión (profundidad {params.treeMaxDepth})
            </h3>
            <DecisionTreeChart
              title="Puntos de entrenamiento y regiones del árbol"
              training={training}
              query={query}
              regions={treeRegions}
              queryLeaf={treePrediction.leaf}
              predictedLabel={treePrediction.predictedLabel}
            />
            <p className="mt-2 text-xs text-muted-foreground">
              Precisión de entrenamiento: {formatPercent(treeAccuracy, 0)}
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-6 border border-border bg-surface p-5">
        <div>
          <h3 className="font-mono text-xs uppercase tracking-wide text-muted-foreground">
            Dataset compartido
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Un solo dataset alimenta a ambos algoritmos: cambiar estos controles regenera los puntos que ven
            KNN y el árbol por igual, para que la comparación no sea un artefacto de datos distintos.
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

        <div className="flex flex-col gap-1.5">
          <label htmlFor="compare-preset" className="text-sm font-medium text-foreground">
            Dataset
          </label>
          <select
            id="compare-preset"
            value={params.preset}
            onChange={(event) => handleParamChange({ preset: event.target.value as CompareDatasetPreset })}
            className="border border-border-strong bg-surface px-3 py-2 text-sm text-foreground"
          >
            <option value="blobs">Blobs (3 clases)</option>
            <option value="circles">Círculos concéntricos (2 clases)</option>
          </select>
        </div>

        <SliderControl
          label="Puntos por grupo"
          value={params.pointsPerGroup}
          min={POINTS_PER_GROUP_MIN}
          max={POINTS_PER_GROUP_MAX}
          step={1}
          onChange={(value) => handleParamChange({ pointsPerGroup: Math.round(value) })}
        />

        <SliderControl
          label="Dispersión"
          description="Desviación estándar del ruido gaussiano de cada grupo."
          value={params.spread}
          min={SPREAD_MIN}
          max={SPREAD_MAX}
          step={0.1}
          formatValue={(value) => value.toFixed(1)}
          onChange={(value) => handleParamChange({ spread: value })}
        />

        <button
          type="button"
          onClick={handleNewSeed}
          className="border border-border-strong px-3 py-1.5 text-sm text-foreground hover:border-accent"
        >
          Nueva seed
        </button>

        <div className="border-t border-border pt-4">
          <h3 className="mb-2 font-mono text-xs uppercase tracking-wide text-muted-foreground">
            Hiperparámetros de KNN
          </h3>
          <SliderControl
            label="k"
            value={params.knnK}
            min={K_MIN}
            max={K_MAX}
            step={1}
            onChange={(value) => handleParamChange({ knnK: Math.round(value) })}
          />
          <fieldset className="mt-3 flex flex-col gap-1.5">
            <legend className="text-sm font-medium text-foreground">Métrica de distancia</legend>
            {(["euclidean", "manhattan"] as DistanceMetric[]).map((metric) => (
              <label key={metric} className="flex items-center gap-2 text-sm text-foreground">
                <input
                  type="radio"
                  name="compare-knn-metric"
                  value={metric}
                  checked={params.knnMetric === metric}
                  onChange={() => handleParamChange({ knnMetric: metric })}
                  className="h-4 w-4 border-border-strong"
                />
                {metric === "euclidean" ? "Euclídea" : "Manhattan"}
              </label>
            ))}
          </fieldset>
          <label className="mt-3 flex items-center gap-2 text-sm text-foreground">
            <input
              type="checkbox"
              checked={params.knnScaled}
              onChange={(event) => handleParamChange({ knnScaled: event.target.checked })}
              className="h-4 w-4 border-border-strong"
            />
            Estandarizar features
          </label>
        </div>

        <div className="border-t border-border pt-4">
          <h3 className="mb-2 font-mono text-xs uppercase tracking-wide text-muted-foreground">
            Hiperparámetros del árbol
          </h3>
          <SliderControl
            label="Profundidad máxima"
            value={params.treeMaxDepth}
            min={MAX_DEPTH_MIN}
            max={MAX_DEPTH_MAX}
            step={1}
            onChange={(value) => handleParamChange({ treeMaxDepth: Math.round(value) })}
          />
          <SliderControl
            label="Mínimo de muestras para dividir"
            value={params.treeMinSamplesSplit}
            min={MIN_SAMPLES_SPLIT_MIN}
            max={MIN_SAMPLES_SPLIT_MAX}
            step={1}
            onChange={(value) => handleParamChange({ treeMinSamplesSplit: Math.round(value) })}
          />
        </div>

        <div className="border-t border-border pt-4">
          <h3 className="mb-2 font-mono text-xs uppercase tracking-wide text-muted-foreground">
            Punto de consulta
          </h3>
          <div className="flex gap-3">
            <NumberField
              label="x"
              value={params.queryX}
              min={QUERY_MIN}
              max={QUERY_MAX}
              step={0.1}
              onChange={(value) => handleParamChange({ queryX: clamp(value, QUERY_MIN, QUERY_MAX) })}
            />
            <NumberField
              label="y"
              value={params.queryY}
              min={QUERY_MIN}
              max={QUERY_MAX}
              step={0.1}
              onChange={(value) => handleParamChange({ queryY: clamp(value, QUERY_MIN, QUERY_MAX) })}
            />
          </div>
          <button
            type="button"
            onClick={handleResetQuery}
            className="mt-3 border border-border-strong px-3 py-1.5 text-sm text-foreground hover:border-accent"
          >
            Restablecer punto de consulta
          </button>
        </div>

        <button
          type="button"
          onClick={handleCopyLink}
          className="border border-accent bg-accent px-3 py-1.5 text-sm text-accent-foreground"
        >
          Copiar enlace compartible
        </button>
        <p className="text-xs leading-relaxed text-muted-foreground">
          El enlace reproduce exactamente el dataset compartido y los hiperparámetros de ambos algoritmos.
        </p>

        <p aria-live="polite" className="text-xs text-muted-foreground">
          {announcement}
        </p>
      </div>
    </div>
  );
}
