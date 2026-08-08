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
  type DatasetPreset,
  type DecisionTreeParams,
} from "@/lib/params/decision-tree-params";
import { clamp } from "@/lib/strict-number";
import type { Locale } from "@/i18n/config";
import { DecisionTreeChart } from "./decision-tree-chart";
import { DecisionTreeDiagram } from "./decision-tree-diagram";
import { DecisionTreeEnsembleChart } from "./decision-tree-ensemble-chart";
import { getDecisionTreeContent } from "./content";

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

function buildEducationalCases(content: ReturnType<typeof getDecisionTreeContent>): EducationalCase[] {
  const { educationalCases: cases } = content;
  return [
    {
      ...cases.insufficientDepth,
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
      ...cases.reasonableDepth,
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
      ...cases.excessiveDepth,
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
      ...cases.concentricCircles,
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
      ...cases.smallChangeInstability,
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
      ...cases.baggingReducesVariance,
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
}

interface DecisionTreePlaygroundProps {
  initialParams: DecisionTreeParams;
  initialTraining: LabeledPoint2D[];
  lang: Locale;
}

export function DecisionTreePlayground({ initialParams, initialTraining, lang }: DecisionTreePlaygroundProps) {
  const content = getDecisionTreeContent(lang);
  const EDUCATIONAL_CASES = useMemo(() => buildEducationalCases(content), [content]);
  const [params, setParams] = useState(initialParams);
  const [training, setTraining] = useState<LabeledPoint2D[]>(initialTraining);
  const [announcement, setAnnouncement] = useState("");

  function regenerate(next: DecisionTreeParams, message: string) {
    setTraining(buildDecisionTreeDataset(next));
    setAnnouncement(message);
  }

  function handleParamChange(patch: Partial<DecisionTreeParams>, message?: string) {
    const next = { ...params, ...patch };
    setParams(next);

    const datasetKeys: (keyof DecisionTreeParams)[] = ["seed", "preset", "pointsPerGroup", "spread"];
    if (datasetKeys.some((key) => key in patch)) {
      regenerate(next, message ?? content.datasetRegeneratedAnnouncement);
    }
  }

  function handleNewSeed() {
    const nextSeed = Math.floor(Math.random() * (SEED_MAX - SEED_MIN + 1)) + SEED_MIN;
    handleParamChange({ seed: nextSeed });
  }

  function handleResetQuery() {
    handleParamChange({ queryX: DEFAULT_QUERY_X, queryY: DEFAULT_QUERY_Y });
    setAnnouncement(content.queryResetAnnouncement);
  }

  function applyEducationalCase(educationalCase: EducationalCase) {
    handleParamChange(educationalCase.params, content.educationalCaseAppliedAnnouncement(educationalCase.label));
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
          title={content.chartTitleDefault}
          training={training}
          query={query}
          regions={regions}
          queryLeaf={prediction.leaf}
          predictedLabel={prediction.predictedLabel}
          lang={lang}
        />

        <MetricsPanel
          title={content.classificationResultTitle}
          metrics={[
            { label: content.metricLabels.prediction, value: content.predictionValue(prediction.predictedLabel) },
            {
              label: content.metricLabels.depthUsed,
              value: `${treeDepth(tree)} / ${params.maxDepth}`,
              description: content.depthUsedDescription,
            },
            { label: content.metricLabels.leaves, value: String(countLeaves(tree)) },
            {
              label: content.metricLabels.trainingAccuracy,
              value: formatPercent(trainingAccuracy, 0),
              description: content.trainingAccuracyDescription,
            },
          ]}
        />

        <div>
          <h3 className="mb-2 font-mono text-xs uppercase tracking-wide text-muted-foreground">
            {content.treeStructureHeading}
          </h3>
          <p className="mb-3 text-xs text-muted-foreground">{content.treeStructureBody}</p>
          <DecisionTreeDiagram tree={tree} path={prediction.path} lang={lang} />
        </div>

        {params.compare && shallowTree && deepTree && (
          <div>
            <h3 className="mb-2 font-mono text-xs uppercase tracking-wide text-muted-foreground">
              {content.compareHeading}
            </h3>
            <p className="mb-3 text-xs text-muted-foreground">{content.compareBody}</p>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <DecisionTreeChart
                  title={content.limitedTreeTitle(COMPARE_SHALLOW_DEPTH)}
                  training={training}
                  query={query}
                  regions={shallowRegions}
                  queryLeaf={predict(shallowTree, query).leaf}
                  predictedLabel={predict(shallowTree, query).predictedLabel}
                  lang={lang}
                />
                <p className="mt-2 text-xs text-muted-foreground">
                  {content.trainingAccuracyLabel(formatPercent(evaluateAccuracy(shallowTree, training), 0))}
                </p>
              </div>
              <div>
                <DecisionTreeChart
                  title={content.deepTreeTitle(COMPARE_DEEP_DEPTH)}
                  training={training}
                  query={query}
                  regions={deepRegions}
                  queryLeaf={predict(deepTree, query).leaf}
                  predictedLabel={predict(deepTree, query).predictedLabel}
                  lang={lang}
                />
                <p className="mt-2 text-xs text-muted-foreground">
                  {content.trainingAccuracyLabel(formatPercent(evaluateAccuracy(deepTree, training), 0))}
                </p>
              </div>
            </div>
          </div>
        )}

        {params.ensemble && bootstrapTreeA && bootstrapTreeB && ensemble && ensemblePrediction && (
          <div>
            <h3 className="mb-2 font-mono text-xs uppercase tracking-wide text-muted-foreground">
              {content.ensembleHeading}
            </h3>
            <p className="mb-3 text-xs text-muted-foreground">{content.ensembleBody(params.nTrees)}</p>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
              <div>
                <DecisionTreeChart
                  title={content.individualTreeTitle(params.ensembleSeed)}
                  training={bootstrapSampleA}
                  query={query}
                  regions={bootstrapRegionsA}
                  queryLeaf={predict(bootstrapTreeA, query).leaf}
                  predictedLabel={predict(bootstrapTreeA, query).predictedLabel}
                  lang={lang}
                />
                <p className="mt-2 text-xs text-muted-foreground">
                  {content.fullDatasetAccuracyLabel(formatPercent(evaluateAccuracy(bootstrapTreeA, training), 0))}
                </p>
              </div>
              <div>
                <DecisionTreeChart
                  title={content.individualTreeTitle(secondBootstrapSeed(params.ensembleSeed))}
                  training={bootstrapSampleB}
                  query={query}
                  regions={bootstrapRegionsB}
                  queryLeaf={predict(bootstrapTreeB, query).leaf}
                  predictedLabel={predict(bootstrapTreeB, query).predictedLabel}
                  lang={lang}
                />
                <p className="mt-2 text-xs text-muted-foreground">
                  {content.fullDatasetAccuracyLabel(formatPercent(evaluateAccuracy(bootstrapTreeB, training), 0))}
                </p>
              </div>
              <div>
                <DecisionTreeEnsembleChart
                  title={content.ensembleTreeTitle(params.nTrees)}
                  training={training}
                  query={query}
                  boundaryCells={ensembleBoundary}
                  boundaryResolution={Math.min(ENSEMBLE_BOUNDARY_RESOLUTION, MAX_ENSEMBLE_BOUNDARY_RESOLUTION)}
                  predictedLabel={ensemblePrediction.predictedLabel}
                  nTrees={params.nTrees}
                  lang={lang}
                />
                <p className="mt-2 text-xs text-muted-foreground">
                  {content.ensembleTrainingAccuracyLabel(formatPercent(ensembleAccuracy, 0))}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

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
          <label htmlFor="decision-tree-preset" className="text-sm font-medium text-foreground">
            {content.datasetLabel}
          </label>
          <select
            id="decision-tree-preset"
            value={params.preset}
            onChange={(event) => handleParamChange({ preset: event.target.value as DatasetPreset })}
            className="border border-border-strong bg-surface px-3 py-2 text-sm text-foreground"
          >
            <option value="blobs">{content.datasetOptions.blobs}</option>
            <option value="circles">{content.datasetOptions.circles}</option>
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
          <h3 className="mb-2 font-mono text-xs uppercase tracking-wide text-muted-foreground">
            {content.treeHyperparametersHeading}
          </h3>
          <SliderControl
            label={content.maxDepthLabel}
            description={content.maxDepthDescription}
            value={params.maxDepth}
            min={MAX_DEPTH_MIN}
            max={MAX_DEPTH_MAX}
            step={1}
            onChange={(value) => handleParamChange({ maxDepth: Math.round(value) })}
          />

          <SliderControl
            label={content.minSamplesSplitLabel}
            description={content.minSamplesSplitDescription}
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
            {content.compareCheckboxLabel}
          </label>
        </div>

        <div className="border-t border-border pt-4">
          <h3 className="mb-2 font-mono text-xs uppercase tracking-wide text-muted-foreground">
            {content.baggingHeading}
          </h3>
          <p className="mb-3 text-xs text-muted-foreground">{content.baggingBody}</p>

          <label className="mb-3 flex items-center gap-2 text-sm text-foreground">
            <input
              type="checkbox"
              checked={params.ensemble}
              onChange={(event) => handleParamChange({ ensemble: event.target.checked })}
              className="h-4 w-4 border-border-strong"
            />
            {content.showEnsembleCheckboxLabel}
          </label>

          {params.ensemble && (
            <>
              <SliderControl
                label={content.nTreesLabel}
                description={content.nTreesDescription}
                value={params.nTrees}
                min={N_TREES_SLIDER_MIN}
                max={N_TREES_SLIDER_MAX}
                step={1}
                onChange={(value) => handleParamChange({ nTrees: Math.round(value) })}
              />

              <NumberField
                label={content.bootstrapSeedLabel}
                description={content.bootstrapSeedDescription}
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
            {content.queryPointHeading}
          </h3>
          <div className="flex gap-3">
            <NumberField
              label={content.xLabel}
              value={params.queryX}
              min={QUERY_MIN}
              max={QUERY_MAX}
              step={0.1}
              onChange={(value) => handleParamChange({ queryX: clamp(value, QUERY_MIN, QUERY_MAX) })}
            />
            <NumberField
              label={content.yLabel}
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
            {content.resetQueryButton}
          </button>
        </div>

        <div className="border-t border-border pt-4">
          <h3 className="mb-2 font-mono text-xs uppercase tracking-wide text-muted-foreground">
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

        <p aria-live="polite" className="text-xs text-muted-foreground">
          {announcement}
        </p>
      </div>
    </div>
  );
}
