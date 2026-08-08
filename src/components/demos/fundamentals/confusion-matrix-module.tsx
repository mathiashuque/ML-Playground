"use client";

import { useId, useState } from "react";
import { MetricsPanel } from "@/components/ui/metrics-panel";
import { UndoButton } from "@/components/ui/undo-button";
import { ExportCsvButton } from "@/components/ui/export-csv-button";
import { useUndoableState } from "@/lib/hooks/use-undoable-state";
import { useUndoShortcut } from "@/lib/hooks/use-undo-shortcut";
import {
  accuracy,
  f1Score,
  getConfusionPreset,
  getConfusionPresets,
  invertPositiveClass,
  precision,
  recall,
  specificity,
  totalCount,
  type ConfusionCounts,
  type MetricResult,
} from "@/lib/ml/classification-metrics";
import { formatPercent } from "@/lib/ml/format";
import type { Locale } from "@/i18n/config";
import { getFundamentalsContent } from "./content";

function metricValue(result: MetricResult, undefinedValue: string): string {
  return result.defined ? formatPercent(result.value, 1) : undefinedValue;
}

function metricDescription(result: MetricResult, definedFor: string, content: ReturnType<typeof getFundamentalsContent>): string | undefined {
  return result.defined ? undefined : content.metricUndefinedDescription(definedFor);
}

function orientedCounts(presetId: string, positiveInverted: boolean, lang: Locale): ConfusionCounts {
  const base = getConfusionPreset(presetId, lang).counts;
  return positiveInverted ? invertPositiveClass(base) : base;
}

interface ConfusionMatrixModuleProps {
  presetId: string;
  positiveInverted: boolean;
  onPresetChange: (id: string) => void;
  onPositiveInvertedChange: (inverted: boolean) => void;
  lang: Locale;
}

interface CellSpec {
  key: keyof ConfusionCounts;
  rowLabel: string;
  columnLabel: string;
  agreement: "hit" | "miss";
}

function buildCells(content: ReturnType<typeof getFundamentalsContent>): CellSpec[] {
  return [
    { key: "truePositive", ...content.cells.truePositive, agreement: "hit" },
    { key: "falsePositive", ...content.cells.falsePositive, agreement: "miss" },
    { key: "falseNegative", ...content.cells.falseNegative, agreement: "miss" },
    { key: "trueNegative", ...content.cells.trueNegative, agreement: "hit" },
  ];
}

export function ConfusionMatrixModule({
  presetId,
  positiveInverted,
  onPresetChange,
  onPositiveInvertedChange,
  lang,
}: ConfusionMatrixModuleProps) {
  const content = getFundamentalsContent(lang);
  const CELLS = buildCells(content);
  const orientationKey = `${presetId}:${positiveInverted}`;
  const [lastOrientationKey, setLastOrientationKey] = useState(orientationKey);
  const countsUndo = useUndoableState<ConfusionCounts>(orientedCounts(presetId, positiveInverted, lang));
  const counts = countsUndo.state;
  const [isCustom, setIsCustom] = useState(false);
  const idPrefix = useId();
  const preset = getConfusionPreset(presetId, lang);
  const presets = getConfusionPresets(lang);

  // Reset the (session-only) edited counts — and their undo history —
  // whenever the preset or the positive-class orientation changes, following
  // React's documented "adjusting state when a prop changes" pattern — a
  // `useEffect` here would apply the reset one render late, flashing the
  // stale matrix.
  if (orientationKey !== lastOrientationKey) {
    setLastOrientationKey(orientationKey);
    countsUndo.reset(orientedCounts(presetId, positiveInverted, lang));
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
    countsUndo.reset(orientedCounts(presetId, positiveInverted, lang));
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
    { label: content.metricLabels.accuracy, result: accuracy(counts), definedFor: content.metricUndefinedFor.samples },
    { label: content.metricLabels.precision, result: precision(counts), definedFor: content.metricUndefinedFor.positivePredictions },
    { label: content.metricLabels.recall, result: recall(counts), definedFor: content.metricUndefinedFor.realPositives },
    { label: content.metricLabels.f1, result: f1Score(counts), definedFor: content.metricUndefinedFor.precisionOrRecall },
    { label: content.metricLabels.specificity, result: specificity(counts), definedFor: content.metricUndefinedFor.realNegatives },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${idPrefix}-preset`} className="text-sm font-medium text-foreground">
          {content.confusionPresetLabel}
        </label>
        <select
          id={`${idPrefix}-preset`}
          value={presetId}
          onChange={(event) => onPresetChange(event.target.value)}
          className="w-full max-w-sm border border-border-strong bg-surface px-3 py-2 text-sm text-foreground"
        >
          {presets.map((option) => (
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
        {content.invertPositiveClassLabel}
      </label>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <div className="min-w-0">
        <table className="w-full table-fixed border-separate border-spacing-1 text-left text-sm">
          <caption className="mb-3 text-left text-xs leading-relaxed text-muted-foreground">
            {content.matrixCaption}
          </caption>
          <thead>
            <tr>
              <th scope="col" className="w-[34%] p-2 font-mono text-[10px] tracking-wide text-muted-foreground uppercase sm:text-[11px]">
                {content.predictedRealHeader}
              </th>
              <th scope="col" className="p-2 text-center text-xs font-semibold text-foreground">
                {content.positiveColumnHeader}
              </th>
              <th scope="col" className="p-2 text-center text-xs font-semibold text-foreground">
                {content.negativeColumnHeader}
              </th>
            </tr>
          </thead>
          <tbody>
            {[0, 1].map((rowIndex) => (
              <tr key={rowIndex}>
                <th scope="row" className="p-2 text-[11px] font-semibold text-foreground sm:text-xs">
                  {content.predictedRowLabel(rowIndex === 0)}
                </th>
                {[0, 1].map((colIndex) => {
                  const cell = CELLS[rowIndex * 2 + colIndex];
                  const inputId = `${idPrefix}-${cell.key}`;
                  const agreementLabel = cell.agreement === "hit" ? content.hitLabel : content.missLabel;
                  return (
                    <td
                      key={cell.key}
                      className={`border p-3 align-top ${
                        cell.agreement === "hit"
                          ? "border-accent bg-background"
                          : "border-border bg-surface-raised"
                      }`}
                    >
                      <label htmlFor={inputId} className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-mono font-semibold text-foreground">
                          {cell.key === "truePositive" && "TP"}
                          {cell.key === "falsePositive" && "FP"}
                          {cell.key === "falseNegative" && "FN"}
                          {cell.key === "trueNegative" && "TN"}
                        </span>
                        <span className={cell.agreement === "hit" ? "text-success" : "text-signal"}>
                          {agreementLabel}
                        </span>
                      </label>
                      <input
                        id={inputId}
                        aria-label={content.cellAriaLabel(cell.rowLabel, cell.columnLabel, agreementLabel)}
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
          <p className="font-mono text-[11px] font-semibold tracking-wide text-accent uppercase">{content.howToReadLabel}</p>
          <p className="mt-2 text-sm leading-relaxed text-foreground">{content.howToReadBody}</p>
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{content.totalSamplesLabel(total)}</p>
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
              {content.resetToPresetButton}
            </button>
          )}
        </div>
        <p className="mt-2 text-xs text-muted-foreground">{content.undoShortcutHelp}</p>
      </div>

      <div className="border-t border-border pt-5">
        <div className="mb-2 flex items-center justify-end">
          <ExportCsvButton
            filename={content.csvFilename(presetId, new Date().toISOString().slice(0, 10))}
            headers={content.csvHeaders}
            rows={[
              [content.csvRowLabels.truePositives, counts.truePositive],
              [content.csvRowLabels.falsePositives, counts.falsePositive],
              [content.csvRowLabels.falseNegatives, counts.falseNegative],
              [content.csvRowLabels.trueNegatives, counts.trueNegative],
              ...metrics.map((metric) => [
                metric.label.toLowerCase(),
                metric.result.defined ? metric.result.value : content.undefinedValue,
              ] as [string, string | number]),
            ]}
          />
        </div>
        <MetricsPanel
          title={content.metricsCalculatedTitle}
          metrics={metrics.map((metric) => ({
            label: metric.label,
            value: metricValue(metric.result, content.undefinedValue),
            description: metricDescription(metric.result, metric.definedFor, content),
          }))}
        />
      </div>
    </div>
  );
}
