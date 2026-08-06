"use client";

import { useId, useState } from "react";
import { MetricsPanel } from "@/components/ui/metrics-panel";
import {
  accuracy,
  CONFUSION_PRESETS,
  f1Score,
  getConfusionPreset,
  invertPositiveClass,
  precision,
  recall,
  specificity,
  totalCount,
  type ConfusionCounts,
  type MetricResult,
} from "@/lib/ml/classification-metrics";
import { formatPercent } from "@/lib/ml/format";

function metricValue(result: MetricResult): string {
  return result.defined ? formatPercent(result.value, 1) : "indefinido";
}

function metricDescription(result: MetricResult, definedFor: string): string | undefined {
  return result.defined ? undefined : `Indefinido: no hay ${definedFor} en esta matriz.`;
}

function orientedCounts(presetId: string, positiveInverted: boolean): ConfusionCounts {
  const base = getConfusionPreset(presetId).counts;
  return positiveInverted ? invertPositiveClass(base) : base;
}

interface ConfusionMatrixModuleProps {
  presetId: string;
  positiveInverted: boolean;
  onPresetChange: (id: string) => void;
  onPositiveInvertedChange: (inverted: boolean) => void;
}

interface CellSpec {
  key: keyof ConfusionCounts;
  rowLabel: string;
  columnLabel: string;
  agreement: "acierto" | "error";
}

const CELLS: CellSpec[] = [
  { key: "truePositive", rowLabel: "Predicho: positivo", columnLabel: "Real: positivo", agreement: "acierto" },
  { key: "falsePositive", rowLabel: "Predicho: positivo", columnLabel: "Real: negativo", agreement: "error" },
  { key: "falseNegative", rowLabel: "Predicho: negativo", columnLabel: "Real: positivo", agreement: "error" },
  { key: "trueNegative", rowLabel: "Predicho: negativo", columnLabel: "Real: negativo", agreement: "acierto" },
];

export function ConfusionMatrixModule({
  presetId,
  positiveInverted,
  onPresetChange,
  onPositiveInvertedChange,
}: ConfusionMatrixModuleProps) {
  const orientationKey = `${presetId}:${positiveInverted}`;
  const [lastOrientationKey, setLastOrientationKey] = useState(orientationKey);
  const [counts, setCounts] = useState<ConfusionCounts>(() => orientedCounts(presetId, positiveInverted));
  const [isCustom, setIsCustom] = useState(false);
  const idPrefix = useId();
  const preset = getConfusionPreset(presetId);

  // Reset the (session-only) edited counts whenever the preset or the
  // positive-class orientation changes, following React's documented
  // "adjusting state when a prop changes" pattern — a `useEffect` here would
  // apply the reset one render late, flashing the stale matrix.
  if (orientationKey !== lastOrientationKey) {
    setLastOrientationKey(orientationKey);
    setCounts(orientedCounts(presetId, positiveInverted));
    setIsCustom(false);
  }

  function updateCount(key: keyof ConfusionCounts, raw: number) {
    if (!Number.isFinite(raw) || raw < 0) return;
    setCounts((current) => ({ ...current, [key]: Math.round(raw) }));
    setIsCustom(true);
  }

  function resetToPreset() {
    setCounts(orientedCounts(presetId, positiveInverted));
    setIsCustom(false);
  }

  const total = totalCount(counts);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${idPrefix}-preset`} className="text-sm font-medium text-foreground">
          Preset de matriz
        </label>
        <select
          id={`${idPrefix}-preset`}
          value={presetId}
          onChange={(event) => onPresetChange(event.target.value)}
          className="w-full max-w-sm border border-border-strong bg-surface px-3 py-2 text-sm text-foreground"
        >
          {CONFUSION_PRESETS.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </select>
        <p className="text-xs text-muted-foreground">{preset.description}</p>
      </div>

      <label className="flex items-center gap-2 text-sm text-foreground">
        <input
          type="checkbox"
          checked={positiveInverted}
          onChange={(event) => onPositiveInvertedChange(event.target.checked)}
          className="h-4 w-4 border-border-strong"
        />
        Invertir clase positiva
      </label>

      <div>
        <table className="w-full max-w-xl border-separate border-spacing-1 text-left text-sm">
          <caption className="mb-2 text-left text-xs text-muted-foreground">
            Matriz de confusión editable. Cada celda indica si la predicción fue un acierto o un error,
            además del recuento — la distinción no depende del color.
          </caption>
          <tbody>
            {[0, 1].map((rowIndex) => (
              <tr key={rowIndex}>
                {[0, 1].map((colIndex) => {
                  const cell = CELLS[rowIndex * 2 + colIndex];
                  const inputId = `${idPrefix}-${cell.key}`;
                  return (
                    <td key={cell.key} className="border border-border p-2 align-top">
                      <label htmlFor={inputId} className="block text-xs text-muted-foreground">
                        {cell.rowLabel} · {cell.columnLabel}{" "}
                        <span className="font-medium text-foreground">
                          ({cell.agreement === "acierto" ? "acierto" : "error"})
                        </span>
                      </label>
                      <input
                        id={inputId}
                        type="number"
                        inputMode="numeric"
                        min={0}
                        step={1}
                        value={counts[cell.key]}
                        onChange={(event) => updateCount(cell.key, event.target.valueAsNumber)}
                        className="mt-1 w-24 border border-border-strong bg-surface px-2 py-1 font-mono text-sm text-foreground"
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-2 text-xs text-muted-foreground">Total de muestras: {total}.</p>
        {isCustom && (
          <button
            type="button"
            onClick={resetToPreset}
            className="mt-2 border border-border-strong px-3 py-1.5 text-xs text-foreground hover:border-accent"
          >
            Restablecer al preset
          </button>
        )}
      </div>

      <MetricsPanel
        title="Métricas calculadas sobre la matriz"
        metrics={[
          {
            label: "Accuracy",
            value: metricValue(accuracy(counts)),
            description: metricDescription(accuracy(counts), "muestras"),
          },
          {
            label: "Precision",
            value: metricValue(precision(counts)),
            description: metricDescription(precision(counts), "predicciones positivas"),
          },
          {
            label: "Recall",
            value: metricValue(recall(counts)),
            description: metricDescription(recall(counts), "positivos reales"),
          },
          {
            label: "F1",
            value: metricValue(f1Score(counts)),
            description: metricDescription(f1Score(counts), "precision o recall definidos"),
          },
          {
            label: "Specificity",
            value: metricValue(specificity(counts)),
            description: metricDescription(specificity(counts), "negativos reales"),
          },
        ]}
      />
    </div>
  );
}
