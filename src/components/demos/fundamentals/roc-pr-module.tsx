"use client";

import { useMemo } from "react";
import { MetricsPanel } from "@/components/ui/metrics-panel";
import {
  buildPresetScoredSamples,
  getConfusionPreset,
  invertPositiveClass,
  prAuc,
  prCurve,
  rocAuc,
  rocCurve,
  type ConfusionCounts,
} from "@/lib/ml/classification-metrics";
import { formatNumber } from "@/lib/ml/format";
import type { Locale } from "@/i18n/config";
import { PrChart, RocChart } from "./roc-pr-chart";
import { getFundamentalsContent } from "./content";

function orientedCounts(presetId: string, positiveInverted: boolean, lang: Locale): ConfusionCounts {
  const base = getConfusionPreset(presetId, lang).counts;
  return positiveInverted ? invertPositiveClass(base) : base;
}

function metricText(
  result: { defined: true; value: number } | { defined: false },
  decimals: number,
  undefinedValue: string,
): string {
  return result.defined ? formatNumber(result.value, decimals) : undefinedValue;
}

interface RocPrModuleProps {
  presetId: string;
  positiveInverted: boolean;
  seed: number;
  lang: Locale;
}

/**
 * Sweeps a decision threshold over per-sample scores to draw the ROC and
 * precision-recall curves for the matrix currently shown in module 2. There
 * is no per-sample dataset behind the confusion-matrix module (it works
 * from aggregate counts, editable directly), so the scores here are
 * synthetic: `buildPresetScoredSamples` reconstructs the exact matrix at
 * threshold 0.5 (see its doc comment), and the seed already used for the
 * module 1 dataset keeps them reproducible for a given URL without adding a
 * second seed control. Hand-edited matrix counts (session-only, see
 * `ConfusionMatrixModule`) are intentionally *not* reflected here — the
 * curves track the reproducible preset, the same boundary the URL params
 * already draw between shareable and session-only state.
 */
export function RocPrModule({ presetId, positiveInverted, seed, lang }: RocPrModuleProps) {
  const content = getFundamentalsContent(lang);
  const counts = orientedCounts(presetId, positiveInverted, lang);

  const samples = useMemo(() => buildPresetScoredSamples(counts, seed), [counts, seed]);
  const roc = useMemo(() => rocCurve(samples), [samples]);
  const pr = useMemo(() => prCurve(samples), [samples]);
  const auc = useMemo(() => rocAuc(roc), [roc]);
  const averagePrecision = useMemo(() => prAuc(pr), [pr]);

  const rocSummary = content.rocSummary(samples.length, metricText(auc, 3, content.undefinedValue));
  const prSummary = content.prSummary(metricText(averagePrecision, 3, content.undefinedValue));

  return (
    <div className="mt-4 flex flex-col gap-5">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-sm border border-border bg-background p-4">
          <p className="text-sm font-semibold text-foreground">{content.whatIsThresholdTitle}</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{content.whatIsThresholdBody}</p>
        </div>
        <div className="rounded-sm border border-border bg-background p-4">
          <p className="text-sm font-semibold text-foreground">{content.whatDoesEachCurveShowTitle}</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{content.whatDoesEachCurveShowBody}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <RocChart points={roc} summary={rocSummary} lang={lang} />
        <PrChart points={pr} summary={prSummary} lang={lang} />
      </div>

      <MetricsPanel
        title={content.areaUnderCurveTitle}
        metrics={[
          {
            label: content.aucRocLabel,
            value: metricText(auc, 3, content.undefinedValue),
            description: !auc.defined ? content.aucUndefinedDescription : content.aucRocDescription,
          },
          {
            label: content.aucPrLabel,
            value: metricText(averagePrecision, 3, content.undefinedValue),
            description: !averagePrecision.defined ? content.aucUndefinedDescription : content.aucPrDescription,
          },
        ]}
      />

      <p className="text-xs leading-relaxed text-muted-foreground">
        {content.curvesNote(samples.length, counts.truePositive, counts.falsePositive, counts.falseNegative, counts.trueNegative)}
      </p>
    </div>
  );
}
