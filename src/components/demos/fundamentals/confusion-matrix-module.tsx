"use client";

import { useId, useState } from "react";
import { MetricsPanel } from "@/components/ui/metrics-panel";
import { UndoButton } from "@/components/ui/undo-button";
import { ExportCsvButton } from "@/components/ui/export-csv-button";
import { useUndoableState } from "@/lib/hooks/use-undoable-state";
import { useUndoShortcut } from "@/lib/hooks/use-undo-shortcut";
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
  const countsUndo = useUndoableState<ConfusionCounts>(orientedCounts(presetId, positiveInverted));
  const counts = countsUndo.state;
  const [isCustom, setIsCustom] = useState(false);
  const idPrefix = useId();
  const preset = getConfusionPreset(presetId);

  // Reset the (session-only) edited counts — and their undo history —
  // whenever the preset or the positive-class orientation changes, following
  // React's documented "adjusting state when a prop changes" pattern — a
  // `useEffect` here would apply the reset one render late, flashing the
  // stale matrix.
  if (orientationKey !== lastOrientationKey) {
    setLastOrientationKey(orientationKey);
    countsUndo.reset(orientedCounts(presetId, positiveInverted));
    setIsCustom(false);
  }

  function updateCount(key: keyof ConfusionCounts, raw: number) {
    if (!Number.isFinite(raw) || raw < 0) return;
    countsUndo.setLive({ ...counts, [key]: Math.round(raw) });
    setIsCustom(true);
  }

  function commitCount() {
    countsUndo.commit();
  }

  function resetToPreset() {
    countsUndo.reset(orientedCounts(presetId, positiveInverted));
    setIsCustom(false);
  }

  function handleUndo() {
    if (!countsUndo.canUndo) return;
    countsUndo.undo();
    setIsCustom(true);
  }

  useUndoShortcut(handleUndo);

  const total = totalCount(counts);
  const metrics = [
    { label: "Accuracy", result: accuracy(counts), definedFor: "muestras" },
    { label: "Precision", result: precision(counts), definedFor: "predicciones positivas" },
    { label: "Recall", result: recall(counts), definedFor: "positivos reales" },
    { label: "F1", result: f1Score(counts), definedFor: "precision o recall definidos" },
    { label: "Specificity", result: specificity(counts), definedFor: "negativos reales" },
  ];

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
                        onBlur={commitCount}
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
        <div className="mt-2 flex flex-wrap gap-2">
          <UndoButton onUndo={handleUndo} canUndo={countsUndo.canUndo} />
          {isCustom && (
            <button
              type="button"
              onClick={resetToPreset}
              className="border border-border-strong px-3 py-1.5 text-xs text-foreground hover:border-accent"
            >
              Restablecer al preset
            </button>
          )}
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          Atajo: Ctrl/Cmd+Z deshace la última edición confirmada (si el foco no está en un campo de texto).
        </p>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-end">
          <ExportCsvButton
            filename={`fundamentos-metricas-${presetId}-${new Date().toISOString().slice(0, 10)}.csv`}
            headers={["metrica", "valor"]}
            rows={[
              ["verdaderos_positivos", counts.truePositive],
              ["falsos_positivos", counts.falsePositive],
              ["falsos_negativos", counts.falseNegative],
              ["verdaderos_negativos", counts.trueNegative],
              ...metrics.map((metric) => [
                metric.label.toLowerCase(),
                metric.result.defined ? metric.result.value : "indefinido",
              ] as [string, string | number]),
            ]}
          />
        </div>
        <MetricsPanel
          title="Métricas calculadas sobre la matriz"
          metrics={metrics.map((metric) => ({
            label: metric.label,
            value: metricValue(metric.result),
            description: metricDescription(metric.result, metric.definedFor),
          }))}
        />
      </div>
    </div>
  );
}
