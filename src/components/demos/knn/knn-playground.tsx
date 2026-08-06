"use client";

import { useMemo, useState } from "react";
import { NumberField } from "@/components/ui/number-field";
import { SliderControl } from "@/components/ui/slider-control";
import { MetricsPanel } from "@/components/ui/metrics-panel";
import { buildKnnDataset } from "@/lib/ml/knn-dataset";
import { computeDecisionBoundaryGrid, prepareClassifier } from "@/lib/ml/knn";
import type { DistanceMetric, LabeledPoint2D } from "@/lib/ml/point";
import { computeDomain } from "@/lib/viz/scale";
import {
  DEFAULT_QUERY_X,
  DEFAULT_QUERY_Y,
  K_MAX,
  K_MIN,
  POINTS_PER_GROUP_MAX,
  POINTS_PER_GROUP_MIN,
  QUERY_MAX,
  QUERY_MIN,
  SEED_MAX,
  SEED_MIN,
  SPREAD_MAX,
  SPREAD_MIN,
  X_SCALE_MAX,
  X_SCALE_MIN,
  serializeKnnParams,
  type DatasetPreset,
  type KnnParams,
} from "@/lib/params/knn-params";
import { clamp } from "@/lib/strict-number";
import { ExportCsvButton } from "@/components/ui/export-csv-button";
import { formatNumber } from "@/lib/ml/format";
import { KnnChart } from "./knn-chart";
import { KnnNeighborsTable } from "./knn-neighbors-table";

const BOUNDARY_RESOLUTION = 40;

interface EducationalCase {
  label: string;
  description: string;
  params: KnnParams;
}

const EDUCATIONAL_CASES: EducationalCase[] = [
  {
    label: "k pequeño, sensible al ruido",
    description: "k=1 con dispersión alta: la frontera se vuelve irregular y persigue cada punto ruidoso.",
    params: {
      seed: 42,
      preset: "blobs",
      pointsPerGroup: 40,
      spread: 3,
      xScale: 1,
      k: 1,
      metric: "euclidean",
      scaled: true,
      queryX: 0,
      queryY: 0,
    },
  },
  {
    label: "k grande, sobre-suavizado",
    description: "Mismo dataset con k=25: la frontera se aplana y pierde estructura local.",
    params: {
      seed: 42,
      preset: "blobs",
      pointsPerGroup: 40,
      spread: 3,
      xScale: 1,
      k: 25,
      metric: "euclidean",
      scaled: true,
      queryX: 0,
      queryY: 0,
    },
  },
  {
    label: "Escalas distintas, sin normalizar",
    description: "x se estira ×8 y el escalado está desactivado: la distancia queda dominada por x.",
    params: {
      seed: 42,
      preset: "blobs",
      pointsPerGroup: 40,
      spread: 1.2,
      xScale: 8,
      k: 5,
      metric: "euclidean",
      scaled: false,
      queryX: 0,
      queryY: 0,
    },
  },
  {
    label: "Escalas distintas, normalizadas",
    description: "El mismo dataset con escalado activado: la predicción cambia al corregir la distorsión.",
    params: {
      seed: 42,
      preset: "blobs",
      pointsPerGroup: 40,
      spread: 1.2,
      xScale: 8,
      k: 5,
      metric: "euclidean",
      scaled: true,
      queryX: 0,
      queryY: 0,
    },
  },
  {
    label: "Círculos concéntricos",
    description: "Dos anillos: una frontera local (k pequeño) separa mejor que una frontera lineal.",
    params: {
      seed: 42,
      preset: "circles",
      pointsPerGroup: 40,
      spread: 0.6,
      xScale: 1,
      k: 5,
      metric: "euclidean",
      scaled: true,
      queryX: 0,
      queryY: 0,
    },
  },
  {
    label: "Empate de votos",
    description: "k=4 con un empate 2-2 entre dos clases: gana la clase con el vecino individual más cercano.",
    params: {
      seed: 0,
      preset: "blobs",
      pointsPerGroup: 15,
      spread: 1.2,
      xScale: 1,
      k: 4,
      metric: "euclidean",
      scaled: true,
      queryX: -1.5,
      queryY: -1,
    },
  },
];

interface KnnPlaygroundProps {
  initialParams: KnnParams;
  initialTraining: LabeledPoint2D[];
}

export function KnnPlayground({ initialParams, initialTraining }: KnnPlaygroundProps) {
  const [params, setParams] = useState(initialParams);
  const [training, setTraining] = useState<LabeledPoint2D[]>(initialTraining);
  const [announcement, setAnnouncement] = useState("");

  function updateUrl(next: Partial<KnnParams>) {
    const query = serializeKnnParams(new URLSearchParams(window.location.search), next);
    window.history.replaceState(null, "", query);
  }

  function regenerate(next: KnnParams, message: string) {
    setTraining(buildKnnDataset(next));
    setAnnouncement(message);
  }

  function handleParamChange(patch: Partial<KnnParams>, message?: string) {
    const next = { ...params, ...patch };
    setParams(next);
    updateUrl(patch);

    const datasetKeys: (keyof KnnParams)[] = ["seed", "preset", "pointsPerGroup", "spread", "xScale"];
    if (datasetKeys.some((key) => key in patch)) {
      regenerate(next, message ?? "Dataset regenerado.");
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

  function applyEducationalCase(educationalCase: EducationalCase) {
    handleParamChange(educationalCase.params, `Configuración de ejemplo aplicada: ${educationalCase.label}.`);
  }

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setAnnouncement("Enlace copiado al portapapeles.");
    } catch {
      setAnnouncement("No se pudo copiar el enlace. Cópialo manualmente desde la barra de direcciones.");
    }
  }

  const isRealDataset = params.preset === "iris";
  const query = useMemo(() => ({ x: params.queryX, y: params.queryY }), [params.queryX, params.queryY]);

  const classifier = useMemo(
    () => prepareClassifier(training, params.k, params.metric, params.scaled),
    [training, params.k, params.metric, params.scaled],
  );

  const result = useMemo(() => classifier.classify(query), [classifier, query]);

  const boundaryDomain = useMemo(
    () => ({
      x: computeDomain(training.map((p) => p.x)),
      y: computeDomain(training.map((p) => p.y)),
    }),
    [training],
  );

  const boundaryCells = useMemo(
    () =>
      computeDecisionBoundaryGrid(
        training,
        params.k,
        params.metric,
        params.scaled,
        [boundaryDomain.x.min, boundaryDomain.x.max],
        [boundaryDomain.y.min, boundaryDomain.y.max],
        BOUNDARY_RESOLUTION,
      ),
    [training, params.k, params.metric, params.scaled, boundaryDomain],
  );

  const kExceedsDataset = params.k > training.length;
  const voteSummary = [...result.voteCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([label, count]) => `clase ${label}: ${count}`)
    .join(" · ");

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px]">
      <div className="flex flex-col gap-6">
        <KnnChart
          training={training}
          query={query}
          neighbors={result.neighbors}
          boundaryCells={boundaryCells}
          boundaryResolution={BOUNDARY_RESOLUTION}
          predictedLabel={result.predictedLabel}
          k={params.k}
        />
        {kExceedsDataset && (
          <p role="status" className="border border-border bg-surface p-3 text-sm text-foreground">
            k={params.k} supera el tamaño del dataset ({training.length} puntos): se usan los{" "}
            {training.length} disponibles como k efectivo.
          </p>
        )}
        <MetricsPanel
          title="Resultado de la clasificación"
          metrics={[
            { label: "Predicción", value: `Clase ${result.predictedLabel}` },
            {
              label: "k efectivo",
              value: `${result.neighbors.length} / ${params.k}`,
              description: kExceedsDataset ? "Limitado por el tamaño del dataset." : undefined,
            },
            {
              label: "Votos",
              value: voteSummary || "—",
              description: "Recuento de vecinos por clase entre los k seleccionados.",
            },
            { label: "Métrica", value: params.metric === "euclidean" ? "Euclídea" : "Manhattan" },
            { label: "Escalado", value: params.scaled ? "Activado" : "Desactivado" },
          ]}
        />
        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <h3 className="font-mono text-xs uppercase tracking-wide text-muted-foreground">
              Vecinos más cercanos
            </h3>
            <ExportCsvButton
              filename={`knn-vecinos-seed-${params.seed}-${new Date().toISOString().slice(0, 10)}.csv`}
              headers={["posicion", "x", "y", "clase", "distancia"]}
              rows={result.neighbors.map((neighbor, index) => [
                index + 1,
                formatNumber(neighbor.point.x, 2),
                formatNumber(neighbor.point.y, 2),
                neighbor.point.label,
                formatNumber(neighbor.distance, 3),
              ])}
            />
          </div>
          <KnnNeighborsTable neighbors={result.neighbors} predictedLabel={result.predictedLabel} />
        </div>
      </div>

      <div className="flex flex-col gap-6 border border-border bg-surface p-5">
        <div>
          <h3 className="font-mono text-xs uppercase tracking-wide text-muted-foreground">
            Generación del dataset
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Cambiar estos controles genera un dataset sintético nuevo. KNN no tiene una fase de
            entrenamiento: cada cambio se refleja de inmediato en la clasificación.
          </p>
        </div>

        <NumberField
          label="Seed"
          description={
            isRealDataset
              ? "Sin efecto: Iris es un dataset real fijo, no generado."
              : "Semilla del generador determinista."
          }
          value={params.seed}
          min={SEED_MIN}
          max={SEED_MAX}
          step={1}
          disabled={isRealDataset}
          onChange={(value) => handleParamChange({ seed: clamp(Math.round(value), SEED_MIN, SEED_MAX) })}
        />

        <div className="flex flex-col gap-1.5">
          <label htmlFor="knn-preset" className="text-sm font-medium text-foreground">
            Dataset
          </label>
          <select
            id="knn-preset"
            value={params.preset}
            onChange={(event) => handleParamChange({ preset: event.target.value as DatasetPreset })}
            className="border border-border-strong bg-surface px-3 py-2 text-sm text-foreground"
          >
            <option value="blobs">Blobs (3 clases)</option>
            <option value="circles">Círculos concéntricos (2 clases)</option>
            <option value="iris">Iris (real, 3 clases)</option>
          </select>
          {isRealDataset && (
            <p className="text-xs text-muted-foreground">
              Dataset real de Fisher (1936), 150 flores, 3 especies — largo y ancho de pétalo en cm. Los
              controles de generación (seed, puntos por grupo, dispersión, escala de x) no aplican mientras
              este dataset está activo.
            </p>
          )}
        </div>

        <SliderControl
          label="Puntos por grupo"
          value={params.pointsPerGroup}
          min={POINTS_PER_GROUP_MIN}
          max={POINTS_PER_GROUP_MAX}
          step={1}
          disabled={isRealDataset}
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
          disabled={isRealDataset}
          onChange={(value) => handleParamChange({ spread: value })}
        />

        <SliderControl
          label="Escala de x"
          description="Estira x para simular una feature medida en otra unidad que y."
          value={params.xScale}
          min={X_SCALE_MIN}
          max={X_SCALE_MAX}
          step={0.5}
          formatValue={(value) => `×${value.toFixed(1)}`}
          disabled={isRealDataset}
          onChange={(value) => handleParamChange({ xScale: value })}
        />

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleNewSeed}
            disabled={isRealDataset}
            className="border border-border-strong px-3 py-1.5 text-sm text-foreground hover:border-accent disabled:cursor-not-allowed disabled:opacity-40"
          >
            Nueva seed
          </button>
        </div>

        <div className="border-t border-border pt-4">
          <h3 className="mb-2 font-mono text-xs uppercase tracking-wide text-muted-foreground">
            Clasificación
          </h3>
          <SliderControl
            label="k"
            description="Cantidad de vecinos consultados."
            value={params.k}
            min={K_MIN}
            max={K_MAX}
            step={1}
            onChange={(value) => handleParamChange({ k: Math.round(value) })}
          />

          <fieldset className="mt-3 flex flex-col gap-1.5">
            <legend className="text-sm font-medium text-foreground">Métrica de distancia</legend>
            {(["euclidean", "manhattan"] as DistanceMetric[]).map((metric) => (
              <label key={metric} className="flex items-center gap-2 text-sm text-foreground">
                <input
                  type="radio"
                  name="knn-metric"
                  value={metric}
                  checked={params.metric === metric}
                  onChange={() => handleParamChange({ metric })}
                  className="h-4 w-4 border-border-strong"
                />
                {metric === "euclidean" ? "Euclídea" : "Manhattan"}
              </label>
            ))}
          </fieldset>

          <label className="mt-3 flex items-center gap-2 text-sm text-foreground">
            <input
              type="checkbox"
              checked={params.scaled}
              onChange={(event) => handleParamChange({ scaled: event.target.checked })}
              className="h-4 w-4 border-border-strong"
            />
            Estandarizar features antes de medir distancia
          </label>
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

        <div className="border-t border-border pt-4">
          <h3 className="mb-2 font-mono text-xs uppercase tracking-wide text-muted-foreground">
            Casos educativos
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

        <button
          type="button"
          onClick={handleCopyLink}
          className="border border-accent bg-accent px-3 py-1.5 text-sm text-accent-foreground"
        >
          Copiar enlace compartible
        </button>
        <p className="text-xs leading-relaxed text-muted-foreground">
          El enlace reproduce exactamente el dataset generado, la clasificación y el punto de consulta:
          esta demo no tiene edición manual de puntos que quede fuera de la URL.
        </p>

        <p aria-live="polite" className="text-xs text-muted-foreground">
          {announcement}
        </p>
      </div>
    </div>
  );
}
