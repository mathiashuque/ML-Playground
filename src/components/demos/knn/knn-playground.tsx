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
  type DatasetPreset,
  type KnnParams,
} from "@/lib/params/knn-params";
import { clamp } from "@/lib/strict-number";
import { ExportCsvButton } from "@/components/ui/export-csv-button";
import { formatNumber } from "@/lib/ml/format";
import type { Locale } from "@/i18n/config";
import { KnnChart } from "./knn-chart";
import { KnnNeighborsTable } from "./knn-neighbors-table";
import { getKnnContent } from "./content";

const BOUNDARY_RESOLUTION = 40;

interface EducationalCase {
  label: string;
  description: string;
  params: KnnParams;
}

function buildEducationalCases(content: ReturnType<typeof getKnnContent>): EducationalCase[] {
  const { educationalCases: cases } = content;
  return [
    {
      ...cases.smallK,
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
      ...cases.largeK,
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
      ...cases.differentScalesRaw,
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
      ...cases.differentScalesScaled,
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
      ...cases.concentricCircles,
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
      ...cases.voteTie,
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
}

interface KnnPlaygroundProps {
  initialParams: KnnParams;
  initialTraining: LabeledPoint2D[];
  lang: Locale;
}

export function KnnPlayground({ initialParams, initialTraining, lang }: KnnPlaygroundProps) {
  const content = getKnnContent(lang);
  const EDUCATIONAL_CASES = useMemo(() => buildEducationalCases(content), [content]);
  const [params, setParams] = useState(initialParams);
  const [training, setTraining] = useState<LabeledPoint2D[]>(initialTraining);
  const [announcement, setAnnouncement] = useState("");

  function regenerate(next: KnnParams, message: string) {
    setTraining(buildKnnDataset(next));
    setAnnouncement(message);
  }

  function handleParamChange(patch: Partial<KnnParams>, message?: string) {
    const next = { ...params, ...patch };
    setParams(next);

    const datasetKeys: (keyof KnnParams)[] = ["seed", "preset", "pointsPerGroup", "spread", "xScale"];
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
    .map(([label, count]) => content.classVoteEntry(label, count))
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
          lang={lang}
        />
        {kExceedsDataset && (
          <p role="status" className="border border-border bg-surface p-3 text-sm text-foreground">
            {content.kExceedsDatasetMessage(params.k, training.length)}
          </p>
        )}
        <MetricsPanel
          title={content.classificationResultTitle}
          metrics={[
            { label: content.metricLabels.prediction, value: content.predictionValue(result.predictedLabel) },
            {
              label: content.metricLabels.effectiveK,
              value: `${result.neighbors.length} / ${params.k}`,
              description: kExceedsDataset ? content.limitedByDatasetSize : undefined,
            },
            {
              label: content.metricLabels.votes,
              value: voteSummary || "—",
              description: content.votesDescription,
            },
            { label: content.metricLabels.metric, value: params.metric === "euclidean" ? content.euclidean : content.manhattan },
            { label: content.metricLabels.scaling, value: params.scaled ? content.scalingOn : content.scalingOff },
          ]}
        />
        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <h3 className="font-mono text-xs uppercase tracking-wide text-muted-foreground">
              {content.nearestNeighborsHeading}
            </h3>
            <ExportCsvButton
              filename={content.csvFilename(params.seed, new Date().toISOString().slice(0, 10))}
              headers={content.csvHeaders}
              rows={result.neighbors.map((neighbor, index) => [
                index + 1,
                formatNumber(neighbor.point.x, 2),
                formatNumber(neighbor.point.y, 2),
                neighbor.point.label,
                formatNumber(neighbor.distance, 3),
              ])}
            />
          </div>
          <KnnNeighborsTable neighbors={result.neighbors} predictedLabel={result.predictedLabel} lang={lang} />
        </div>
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
          description={isRealDataset ? content.seedDisabledDescription : content.seedDescription}
          value={params.seed}
          min={SEED_MIN}
          max={SEED_MAX}
          step={1}
          disabled={isRealDataset}
          onChange={(value) => handleParamChange({ seed: clamp(Math.round(value), SEED_MIN, SEED_MAX) })}
        />

        <div className="flex flex-col gap-1.5">
          <label htmlFor="knn-preset" className="text-sm font-medium text-foreground">
            {content.datasetLabel}
          </label>
          <select
            id="knn-preset"
            value={params.preset}
            onChange={(event) => handleParamChange({ preset: event.target.value as DatasetPreset })}
            className="border border-border-strong bg-surface px-3 py-2 text-sm text-foreground"
          >
            <option value="blobs">{content.datasetOptions.blobs}</option>
            <option value="circles">{content.datasetOptions.circles}</option>
            <option value="iris">{content.datasetOptions.iris}</option>
          </select>
          {isRealDataset && <p className="text-xs text-muted-foreground">{content.irisDescription}</p>}
        </div>

        <SliderControl
          label={content.pointsPerGroupLabel}
          value={params.pointsPerGroup}
          min={POINTS_PER_GROUP_MIN}
          max={POINTS_PER_GROUP_MAX}
          step={1}
          disabled={isRealDataset}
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
          disabled={isRealDataset}
          onChange={(value) => handleParamChange({ spread: value })}
        />

        <SliderControl
          label={content.xScaleLabel}
          description={content.xScaleDescription}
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
            {content.newSeedButton}
          </button>
        </div>

        <div className="border-t border-border pt-4">
          <h3 className="mb-2 font-mono text-xs uppercase tracking-wide text-muted-foreground">
            {content.classificationHeading}
          </h3>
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
            <legend className="text-sm font-medium text-foreground">{content.distanceMetricLegend}</legend>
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
                {metric === "euclidean" ? content.euclidean : content.manhattan}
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
            {content.standardizeCheckboxLabel}
          </label>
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
