"use client";

import { useMemo, useState } from "react";
import { NumberField } from "@/components/ui/number-field";
import { SliderControl } from "@/components/ui/slider-control";
import { MetricsPanel } from "@/components/ui/metrics-panel";
import { buildDecisionTreeDataset } from "@/lib/ml/decision-tree-dataset";
import {
  MAX_TREE_DEPTH,
  buildDecisionTree,
  computeLeafRegions,
  countLeaves,
  evaluateAccuracy,
  predict,
  treeDepth,
} from "@/lib/ml/decision-tree";
import {
  MAX_ENSEMBLE_BOUNDARY_RESOLUTION,
  buildDecisionTreeEnsemble,
  bootstrapSample,
  computeEnsembleDecisionBoundaryGrid,
  evaluateEnsembleAccuracy,
  predictEnsemble,
} from "@/lib/ml/decision-tree-ensemble";
import { createSeededRandom } from "@/lib/ml/random";
import type { LabeledPoint2D } from "@/lib/ml/point";
import { formatPercent } from "@/lib/ml/format";
import { computeDomain } from "@/lib/viz/scale";
import {
  DEFAULT_ENSEMBLE_SEED,
  DEFAULT_N_TREES,
  DEFAULT_QUERY_X,
  DEFAULT_QUERY_Y,
  ENSEMBLE_SEED_MAX,
  ENSEMBLE_SEED_MIN,
  MAX_DEPTH_MAX,
  MAX_DEPTH_MIN,
  MIN_SAMPLES_SPLIT_MAX,
  MIN_SAMPLES_SPLIT_MIN,
  N_TREES_SLIDER_MAX,
  N_TREES_SLIDER_MIN,
  POINTS_PER_GROUP_MAX,
  POINTS_PER_GROUP_MIN,
  QUERY_MAX,
  QUERY_MIN,
  SEED_MAX,
  SEED_MIN,
  SPREAD_MAX,
  SPREAD_MIN,
  serializeDecisionTreeParams,
  type DatasetPreset,
  type DecisionTreeParams,
} from "@/lib/params/decision-tree-params";
import { clamp } from "@/lib/strict-number";
import { DecisionTreeChart } from "./decision-tree-chart";
import { DecisionTreeDiagram } from "./decision-tree-diagram";
import { DecisionTreeEnsembleChart } from "./decision-tree-ensemble-chart";

/**
 * Ensemble boundary grid resolution. Fixed rather than user-controlled (the
 * KNN demo exposes a resolution slider, but this playground is already
 * dense with controls) — `MAX_ENSEMBLE_BOUNDARY_RESOLUTION` was chosen to
 * stay comfortably interactive even at the largest `nTrees`, so a mid-range
 * fixed value keeps every ensemble render fast without another control.
 */
const ENSEMBLE_BOUNDARY_RESOLUTION = 36;

/** Second bootstrap seed for the "two unstable single trees" comparison — always `ensembleSeed + 1`, so it stays reproducible from the URL without a fourth seed param. */
function secondBootstrapSeed(ensembleSeed: number): number {
  return ensembleSeed + 1;
}

const COMPARE_SHALLOW_DEPTH = 1;
const COMPARE_DEEP_DEPTH = MAX_TREE_DEPTH;
const COMPARE_MIN_SAMPLES_SPLIT = 2;

interface EducationalCase {
  label: string;
  description: string;
  params: DecisionTreeParams;
}

const EDUCATIONAL_CASES: EducationalCase[] = [
  {
    label: "Profundidad insuficiente (underfitting)",
    description:
      "Con un solo nivel el árbol no alcanza a separar las tres clases: al menos dos quedan mezcladas en la misma hoja.",
    params: {
      seed: 42,
      preset: "blobs",
      pointsPerGroup: 40,
      spread: 2.2,
      maxDepth: 1,
      minSamplesSplit: 2,
      queryX: 0,
      queryY: 0,
      compare: false,
      ensemble: false,
      ensembleSeed: DEFAULT_ENSEMBLE_SEED,
      nTrees: DEFAULT_N_TREES,
    },
  },
  {
    label: "Profundidad razonable",
    description: "El mismo dataset con una profundidad moderada: separa las clases sin fragmentarse en regiones diminutas.",
    params: {
      seed: 42,
      preset: "blobs",
      pointsPerGroup: 40,
      spread: 2.2,
      maxDepth: 3,
      minSamplesSplit: 4,
      queryX: 0,
      queryY: 0,
      compare: false,
      ensemble: false,
      ensembleSeed: DEFAULT_ENSEMBLE_SEED,
      nTrees: DEFAULT_N_TREES,
    },
  },
  {
    label: "Profundidad excesiva (overfitting)",
    description:
      "Mismo dataset con la profundidad máxima: la precisión de entrenamiento sube, pero el árbol memoriza puntos individuales en vez de aprender estructura real.",
    params: {
      seed: 42,
      preset: "blobs",
      pointsPerGroup: 40,
      spread: 2.2,
      maxDepth: MAX_TREE_DEPTH,
      minSamplesSplit: 2,
      queryX: 0,
      queryY: 0,
      compare: false,
      ensemble: false,
      ensembleSeed: DEFAULT_ENSEMBLE_SEED,
      nTrees: DEFAULT_N_TREES,
    },
  },
  {
    label: "Círculos concéntricos",
    description:
      "Un árbol solo corta con líneas horizontales y verticales: aproximar una frontera circular exige muchos escalones pequeños, a diferencia de la frontera local de KNN.",
    params: {
      seed: 42,
      preset: "circles",
      pointsPerGroup: 40,
      spread: 0.6,
      maxDepth: 6,
      minSamplesSplit: 4,
      queryX: 0,
      queryY: 0,
      compare: false,
      ensemble: false,
      ensembleSeed: DEFAULT_ENSEMBLE_SEED,
      nTrees: DEFAULT_N_TREES,
    },
  },
  {
    label: "Inestabilidad ante un cambio pequeño",
    description:
      "Con esta profundidad, prueba el botón «Nueva seed»: el mismo problema produce una estructura de árbol completamente distinta. Es la alta varianza de los árboles profundos.",
    params: {
      seed: 7,
      preset: "blobs",
      pointsPerGroup: 40,
      spread: 1.4,
      maxDepth: 8,
      minSamplesSplit: 2,
      queryX: 0,
      queryY: 0,
      compare: false,
      ensemble: false,
      ensembleSeed: DEFAULT_ENSEMBLE_SEED,
      nTrees: DEFAULT_N_TREES,
    },
  },
  {
    label: "Bagging reduce la varianza",
    description:
      "Mismo dataset inestable que el caso anterior, pero con el ensamble activado: compara los dos árboles bootstrap individuales (muy distintos entre sí) contra la frontera del ensamble, mucho más estable.",
    params: {
      seed: 7,
      preset: "blobs",
      pointsPerGroup: 40,
      spread: 1.4,
      maxDepth: 8,
      minSamplesSplit: 2,
      queryX: 0,
      queryY: 0,
      compare: false,
      ensemble: true,
      ensembleSeed: 1,
      nTrees: 11,
    },
  },
];

interface DecisionTreePlaygroundProps {
  initialParams: DecisionTreeParams;
  initialTraining: LabeledPoint2D[];
}

export function DecisionTreePlayground({ initialParams, initialTraining }: DecisionTreePlaygroundProps) {
  const [params, setParams] = useState(initialParams);
  const [training, setTraining] = useState<LabeledPoint2D[]>(initialTraining);
  const [announcement, setAnnouncement] = useState("");

  function updateUrl(next: Partial<DecisionTreeParams>) {
    const query = serializeDecisionTreeParams(new URLSearchParams(window.location.search), next);
    window.history.replaceState(null, "", query);
  }

  function regenerate(next: DecisionTreeParams, message: string) {
    setTraining(buildDecisionTreeDataset(next));
    setAnnouncement(message);
  }

  function handleParamChange(patch: Partial<DecisionTreeParams>, message?: string) {
    const next = { ...params, ...patch };
    setParams(next);
    updateUrl(patch);

    const datasetKeys: (keyof DecisionTreeParams)[] = ["seed", "preset", "pointsPerGroup", "spread"];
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

  const query = useMemo(() => ({ x: params.queryX, y: params.queryY }), [params.queryX, params.queryY]);

  const tree = useMemo(
    () => buildDecisionTree(training, { maxDepth: params.maxDepth, minSamplesSplit: params.minSamplesSplit }),
    [training, params.maxDepth, params.minSamplesSplit],
  );

  const prediction = useMemo(() => predict(tree, query), [tree, query]);

  const domain = useMemo(
    () => ({
      x: computeDomain([...training.map((p) => p.x), query.x]),
      y: computeDomain([...training.map((p) => p.y), query.y]),
    }),
    [training, query],
  );

  const regions = useMemo(
    () => computeLeafRegions(tree, [domain.x.min, domain.x.max], [domain.y.min, domain.y.max]),
    [tree, domain],
  );

  const trainingAccuracy = useMemo(() => evaluateAccuracy(tree, training), [tree, training]);

  const shallowTree = useMemo(
    () =>
      params.compare
        ? buildDecisionTree(training, { maxDepth: COMPARE_SHALLOW_DEPTH, minSamplesSplit: COMPARE_MIN_SAMPLES_SPLIT })
        : null,
    [training, params.compare],
  );
  const deepTree = useMemo(
    () =>
      params.compare
        ? buildDecisionTree(training, { maxDepth: COMPARE_DEEP_DEPTH, minSamplesSplit: COMPARE_MIN_SAMPLES_SPLIT })
        : null,
    [training, params.compare],
  );
  const shallowRegions = useMemo(
    () => (shallowTree ? computeLeafRegions(shallowTree, [domain.x.min, domain.x.max], [domain.y.min, domain.y.max]) : []),
    [shallowTree, domain],
  );
  const deepRegions = useMemo(
    () => (deepTree ? computeLeafRegions(deepTree, [domain.x.min, domain.x.max], [domain.y.min, domain.y.max]) : []),
    [deepTree, domain],
  );

  // Ensemble ("bagging") section: two single trees, each trained on its own
  // bootstrap resample, show how unstable one tree is under resampling;
  // the ensemble's aggregate boundary (majority vote across `nTrees` such
  // trees) shows the same instability smoothed out. `treeOptions` is shared
  // so the only thing that varies across all three is which data each tree saw.
  const treeOptions = useMemo(
    () => ({ maxDepth: params.maxDepth, minSamplesSplit: params.minSamplesSplit }),
    [params.maxDepth, params.minSamplesSplit],
  );

  const bootstrapSampleA = useMemo(
    () => (params.ensemble ? bootstrapSample(training, createSeededRandom(params.ensembleSeed)) : []),
    [params.ensemble, params.ensembleSeed, training],
  );
  const bootstrapSampleB = useMemo(
    () =>
      params.ensemble
        ? bootstrapSample(training, createSeededRandom(secondBootstrapSeed(params.ensembleSeed)))
        : [],
    [params.ensemble, params.ensembleSeed, training],
  );
  const bootstrapTreeA = useMemo(
    () => (params.ensemble ? buildDecisionTree(bootstrapSampleA, treeOptions) : null),
    [params.ensemble, bootstrapSampleA, treeOptions],
  );
  const bootstrapTreeB = useMemo(
    () => (params.ensemble ? buildDecisionTree(bootstrapSampleB, treeOptions) : null),
    [params.ensemble, bootstrapSampleB, treeOptions],
  );
  const bootstrapRegionsA = useMemo(
    () =>
      bootstrapTreeA
        ? computeLeafRegions(bootstrapTreeA, [domain.x.min, domain.x.max], [domain.y.min, domain.y.max])
        : [],
    [bootstrapTreeA, domain],
  );
  const bootstrapRegionsB = useMemo(
    () =>
      bootstrapTreeB
        ? computeLeafRegions(bootstrapTreeB, [domain.x.min, domain.x.max], [domain.y.min, domain.y.max])
        : [],
    [bootstrapTreeB, domain],
  );

  const ensemble = useMemo(
    () =>
      params.ensemble
        ? buildDecisionTreeEnsemble(training, { ...treeOptions, nTrees: params.nTrees, seed: params.ensembleSeed })
        : null,
    [params.ensemble, params.nTrees, params.ensembleSeed, training, treeOptions],
  );
  const ensembleBoundary = useMemo(
    () =>
      ensemble
        ? computeEnsembleDecisionBoundaryGrid(
            ensemble,
            [domain.x.min, domain.x.max],
            [domain.y.min, domain.y.max],
            Math.min(ENSEMBLE_BOUNDARY_RESOLUTION, MAX_ENSEMBLE_BOUNDARY_RESOLUTION),
          )
        : [],
    [ensemble, domain],
  );
  const ensemblePrediction = useMemo(() => (ensemble ? predictEnsemble(ensemble, query) : null), [ensemble, query]);
  const ensembleAccuracy = useMemo(
    () => (ensemble ? evaluateEnsembleAccuracy(ensemble, training) : 0),
    [ensemble, training],
  );

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px]">
      <div className="flex flex-col gap-6">
        <DecisionTreeChart
          training={training}
          query={query}
          regions={regions}
          queryLeaf={prediction.leaf}
          predictedLabel={prediction.predictedLabel}
        />

        <MetricsPanel
          title="Resultado de la clasificación"
          metrics={[
            { label: "Predicción", value: `Clase ${prediction.predictedLabel}` },
            {
              label: "Profundidad usada",
              value: `${treeDepth(tree)} / ${params.maxDepth}`,
              description: "Puede ser menor que la profundidad máxima si el árbol ya separó todo antes.",
            },
            { label: "Hojas", value: String(countLeaves(tree)) },
            {
              label: "Precisión de entrenamiento",
              value: formatPercent(trainingAccuracy, 0),
              description: "Sobre los mismos puntos usados para construir el árbol: no mide generalización.",
            },
          ]}
        />

        <div>
          <h3 className="mb-2 font-mono text-xs uppercase tracking-wide text-muted-foreground">
            Estructura del árbol
          </h3>
          <p className="mb-3 text-xs text-muted-foreground">
            Los nodos resaltados en acento son el camino que sigue el punto de consulta, de raíz a hoja.
          </p>
          <DecisionTreeDiagram tree={tree} path={prediction.path} />
        </div>

        {params.compare && shallowTree && deepTree && (
          <div>
            <h3 className="mb-2 font-mono text-xs uppercase tracking-wide text-muted-foreground">
              Comparación: árbol limitado vs. árbol profundo
            </h3>
            <p className="mb-3 text-xs text-muted-foreground">
              Mismo dataset, misma <code>minSamplesSplit</code> mínima; solo cambia <code>maxDepth</code>. Una
              precisión de entrenamiento más alta en el árbol profundo no implica que generalice mejor.
            </p>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <DecisionTreeChart
                  title={`Árbol limitado (profundidad ${COMPARE_SHALLOW_DEPTH})`}
                  training={training}
                  query={query}
                  regions={shallowRegions}
                  queryLeaf={predict(shallowTree, query).leaf}
                  predictedLabel={predict(shallowTree, query).predictedLabel}
                />
                <p className="mt-2 text-xs text-muted-foreground">
                  Precisión de entrenamiento: {formatPercent(evaluateAccuracy(shallowTree, training), 0)}
                </p>
              </div>
              <div>
                <DecisionTreeChart
                  title={`Árbol profundo (profundidad ${COMPARE_DEEP_DEPTH})`}
                  training={training}
                  query={query}
                  regions={deepRegions}
                  queryLeaf={predict(deepTree, query).leaf}
                  predictedLabel={predict(deepTree, query).predictedLabel}
                />
                <p className="mt-2 text-xs text-muted-foreground">
                  Precisión de entrenamiento: {formatPercent(evaluateAccuracy(deepTree, training), 0)}
                </p>
              </div>
            </div>
          </div>
        )}

        {params.ensemble && bootstrapTreeA && bootstrapTreeB && ensemble && ensemblePrediction && (
          <div>
            <h3 className="mb-2 font-mono text-xs uppercase tracking-wide text-muted-foreground">
              Ensamble (bagging): varianza de un árbol vs. voto mayoritario
            </h3>
            <p className="mb-3 text-xs text-muted-foreground">
              Los dos primeros paneles son árboles individuales, cada uno entrenado sobre su propia{" "}
              <strong>muestra bootstrap</strong> (misma cantidad de puntos que el dataset, elegidos al azar con
              reemplazo) del mismo dataset y con la misma <code>maxDepth</code>/<code>minSamplesSplit</code>{" "}
              actuales — no cambia nada más que qué puntos vio cada árbol. El tercer panel promedia el voto de{" "}
              {params.nTrees} árboles así. Compara cuánto cambia la frontera entre los dos árboles individuales
              contra cuánto cambia el ensamble si mueves la <em>seed de bootstrap</em>.
            </p>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
              <div>
                <DecisionTreeChart
                  title={`Árbol individual (bootstrap, seed ${params.ensembleSeed})`}
                  training={bootstrapSampleA}
                  query={query}
                  regions={bootstrapRegionsA}
                  queryLeaf={predict(bootstrapTreeA, query).leaf}
                  predictedLabel={predict(bootstrapTreeA, query).predictedLabel}
                />
                <p className="mt-2 text-xs text-muted-foreground">
                  Precisión sobre el dataset completo (no solo su muestra bootstrap):{" "}
                  {formatPercent(evaluateAccuracy(bootstrapTreeA, training), 0)}
                </p>
              </div>
              <div>
                <DecisionTreeChart
                  title={`Árbol individual (bootstrap, seed ${secondBootstrapSeed(params.ensembleSeed)})`}
                  training={bootstrapSampleB}
                  query={query}
                  regions={bootstrapRegionsB}
                  queryLeaf={predict(bootstrapTreeB, query).leaf}
                  predictedLabel={predict(bootstrapTreeB, query).predictedLabel}
                />
                <p className="mt-2 text-xs text-muted-foreground">
                  Precisión sobre el dataset completo (no solo su muestra bootstrap):{" "}
                  {formatPercent(evaluateAccuracy(bootstrapTreeB, training), 0)}
                </p>
              </div>
              <div>
                <DecisionTreeEnsembleChart
                  title={`Ensamble (${params.nTrees} árboles)`}
                  training={training}
                  query={query}
                  boundaryCells={ensembleBoundary}
                  boundaryResolution={Math.min(ENSEMBLE_BOUNDARY_RESOLUTION, MAX_ENSEMBLE_BOUNDARY_RESOLUTION)}
                  predictedLabel={ensemblePrediction.predictedLabel}
                  nTrees={params.nTrees}
                />
                <p className="mt-2 text-xs text-muted-foreground">
                  Precisión de entrenamiento del ensamble: {formatPercent(ensembleAccuracy, 0)}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-6 border border-border bg-surface p-5">
        <div>
          <h3 className="font-mono text-xs uppercase tracking-wide text-muted-foreground">
            Generación del dataset
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Cambiar estos controles genera un dataset sintético nuevo y reconstruye el árbol.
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
          <label htmlFor="decision-tree-preset" className="text-sm font-medium text-foreground">
            Dataset
          </label>
          <select
            id="decision-tree-preset"
            value={params.preset}
            onChange={(event) => handleParamChange({ preset: event.target.value as DatasetPreset })}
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

        <div className="flex flex-wrap gap-3">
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
            Hiperparámetros del árbol
          </h3>
          <SliderControl
            label="Profundidad máxima"
            description="Cuántos niveles de divisiones puede tener el árbol como máximo."
            value={params.maxDepth}
            min={MAX_DEPTH_MIN}
            max={MAX_DEPTH_MAX}
            step={1}
            onChange={(value) => handleParamChange({ maxDepth: Math.round(value) })}
          />

          <SliderControl
            label="Mínimo de muestras para dividir"
            description="Un nodo con menos puntos que este mínimo se vuelve hoja aunque sea impuro."
            value={params.minSamplesSplit}
            min={MIN_SAMPLES_SPLIT_MIN}
            max={MIN_SAMPLES_SPLIT_MAX}
            step={1}
            onChange={(value) => handleParamChange({ minSamplesSplit: Math.round(value) })}
          />

          <label className="mt-3 flex items-center gap-2 text-sm text-foreground">
            <input
              type="checkbox"
              checked={params.compare}
              onChange={(event) => handleParamChange({ compare: event.target.checked })}
              className="h-4 w-4 border-border-strong"
            />
            Comparar árbol limitado vs. árbol profundo
          </label>
        </div>

        <div className="border-t border-border pt-4">
          <h3 className="mb-2 font-mono text-xs uppercase tracking-wide text-muted-foreground">
            Ensamble (bagging)
          </h3>
          <p className="mb-3 text-xs text-muted-foreground">
            Construye varios árboles sobre muestras bootstrap del mismo dataset y combina sus predicciones por
            voto mayoritario.
          </p>

          <label className="mb-3 flex items-center gap-2 text-sm text-foreground">
            <input
              type="checkbox"
              checked={params.ensemble}
              onChange={(event) => handleParamChange({ ensemble: event.target.checked })}
              className="h-4 w-4 border-border-strong"
            />
            Mostrar ensamble
          </label>

          {params.ensemble && (
            <>
              <SliderControl
                label="Número de árboles"
                description="Cuántos árboles bootstrap se combinan por voto mayoritario."
                value={params.nTrees}
                min={N_TREES_SLIDER_MIN}
                max={N_TREES_SLIDER_MAX}
                step={1}
                onChange={(value) => handleParamChange({ nTrees: Math.round(value) })}
              />

              <NumberField
                label="Seed de bootstrap"
                description="Semilla que controla el remuestreo con reemplazo de cada árbol del ensamble."
                value={params.ensembleSeed}
                min={ENSEMBLE_SEED_MIN}
                max={ENSEMBLE_SEED_MAX}
                step={1}
                onChange={(value) =>
                  handleParamChange({ ensembleSeed: clamp(Math.round(value), ENSEMBLE_SEED_MIN, ENSEMBLE_SEED_MAX) })
                }
              />
            </>
          )}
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
          El enlace reproduce exactamente el dataset generado, el árbol y el punto de consulta: esta demo no
          tiene edición manual de puntos que quede fuera de la URL.
        </p>

        <p aria-live="polite" className="text-xs text-muted-foreground">
          {announcement}
        </p>
      </div>
    </div>
  );
}
