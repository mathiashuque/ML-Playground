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
import { PrChart, RocChart } from "./roc-pr-chart";

function orientedCounts(presetId: string, positiveInverted: boolean): ConfusionCounts {
  const base = getConfusionPreset(presetId).counts;
  return positiveInverted ? invertPositiveClass(base) : base;
}

function metricText(result: { defined: true; value: number } | { defined: false }, decimals: number): string {
  return result.defined ? formatNumber(result.value, decimals) : "indefinido";
}

interface RocPrModuleProps {
  presetId: string;
  positiveInverted: boolean;
  seed: number;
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
export function RocPrModule({ presetId, positiveInverted, seed }: RocPrModuleProps) {
  const counts = orientedCounts(presetId, positiveInverted);

  const samples = useMemo(() => buildPresetScoredSamples(counts, seed), [counts, seed]);
  const roc = useMemo(() => rocCurve(samples), [samples]);
  const pr = useMemo(() => prCurve(samples), [samples]);
  const auc = useMemo(() => rocAuc(roc), [roc]);
  const averagePrecision = useMemo(() => prAuc(pr), [pr]);

  const rocSummary = `Curva ROC sobre ${samples.length} muestras sintéticas derivadas de la matriz actual. AUC = ${metricText(auc, 3)}.`;
  const prSummary = `Curva precisión-recall sobre las mismas muestras. Área bajo la curva (precisión promedio) = ${metricText(averagePrecision, 3)}.`;

  return (
    <div className="mt-4 flex flex-col gap-5">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-sm border border-border bg-background p-4">
          <p className="text-sm font-semibold text-foreground">¿Qué es el umbral?</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Es el puntaje mínimo para predecir “positivo”. Al bajarlo aparecen más positivos: sube el recall,
            pero también pueden aumentar las falsas alarmas.
          </p>
        </div>
        <div className="rounded-sm border border-border bg-background p-4">
          <p className="text-sm font-semibold text-foreground">¿Qué muestra cada curva?</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            ROC compara recall con falsas alarmas. Precisión-recall muestra cuánto recall se obtiene sin perder
            precisión y suele ser más informativa con clases desbalanceadas.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <RocChart points={roc} summary={rocSummary} />
        <PrChart points={pr} summary={prSummary} />
      </div>

      <MetricsPanel
        title="Área bajo la curva"
        metrics={[
          {
            label: "AUC-ROC",
            value: metricText(auc, 3),
            description: !auc.defined
              ? "Indefinida: la matriz no tiene a la vez positivos y negativos reales."
              : "1.0 es separación perfecta; 0.5 equivale a ordenar al azar.",
          },
          {
            label: "AUC-PR (precisión promedio)",
            value: metricText(averagePrecision, 3),
            description: !averagePrecision.defined
              ? "Indefinida: la matriz no tiene a la vez positivos y negativos reales."
              : "Más sensible que AUC-ROC cuando la clase positiva es minoritaria.",
          },
        ]}
      />

      <p className="text-xs leading-relaxed text-muted-foreground">
        Nota: las curvas usan {samples.length} puntuaciones sintéticas reproducibles derivadas del preset
        ({counts.truePositive} VP, {counts.falsePositive} FP, {counts.falseNegative} FN y {counts.trueNegative}{" "}
        VN). Con un umbral de 0.5 reproducen la matriz mostrada arriba.
      </p>
    </div>
  );
}
