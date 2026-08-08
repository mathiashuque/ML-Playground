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

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <div className="min-w-0">
        <table className="w-full table-fixed border-separate border-spacing-1 text-left text-sm">
          <caption className="mb-3 text-left text-xs leading-relaxed text-muted-foreground">
            Las filas son las predicciones del modelo y las columnas son los valores reales. Las celdas de
            la diagonal son aciertos; las otras dos son errores.
          </caption>
          <thead>
            <tr>
              <th scope="col" className="w-[34%] p-2 font-mono text-[10px] tracking-wide text-muted-foreground uppercase sm:text-[11px]">
                Predicción ↓ / Real →
              </th>
              <th scope="col" className="p-2 text-center text-xs font-semibold text-foreground">
                Positivo
              </th>
              <th scope="col" className="p-2 text-center text-xs font-semibold text-foreground">
                Negativo
              </th>
            </tr>
          </thead>
          <tbody>
            {[0, 1].map((rowIndex) => (
              <tr key={rowIndex}>
                <th scope="row" className="p-2 text-[11px] font-semibold text-foreground sm:text-xs">
                  Predicho {rowIndex === 0 ? "positivo" : "negativo"}
                </th>
                {[0, 1].map((colIndex) => {
                  const cell = CELLS[rowIndex * 2 + colIndex];
                  const inputId = `${idPrefix}-${cell.key}`;
                  return (
                    <td
                      key={cell.key}
                      className={`border p-3 align-top ${
                        cell.agreement === "acierto"
                          ? "border-accent bg-background"
                          : "border-border bg-surface-raised"
                      }`}
                    >
                      <label htmlFor={inputId} className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-mono font-semibold text-foreground">
                          {cell.key === "truePositive" && "VP"}
                          {cell.key === "falsePositive" && "FP"}
                          {cell.key === "falseNegative" && "FN"}
                          {cell.key === "trueNegative" && "VN"}
                        </span>
                        <span className={cell.agreement === "acierto" ? "text-success" : "text-signal"}>
                          {cell.agreement}
                        </span>
                      </label>
                      <input
                        id={inputId}
                        aria-label={`${cell.rowLabel} · ${cell.columnLabel} (${cell.agreement})`}
                        type="number"
                        inputMode="numeric"
                        min={0}
                        step={1}
                        value={counts[cell.key]}
                        onChange={(event) => updateCount(cell.key, event.target.valueAsNumber)}
                        onBlur={commitCount}
                        className="mt-2 min-w-0 w-full border border-border-strong bg-surface px-2 py-1.5 font-mono text-base font-semibold text-foreground"
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        </div>
        <aside className="rounded-sm border border-border bg-background p-4">
          <p className="font-mono text-[11px] font-semibold tracking-wide text-accent uppercase">Cómo leerla</p>
          <p className="mt-2 text-sm leading-relaxed text-foreground">
            <strong>VP y VN</strong> son aciertos. <strong>FP</strong> es una falsa alarma y <strong>FN</strong>
            es un positivo que el modelo no detectó.
          </p>
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
            Total: {total} muestras. Edita cualquier recuento y observa qué métricas cambian.
          </p>
        </aside>
      </div>
      <div>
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

      <div className="border-t border-border pt-5">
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
