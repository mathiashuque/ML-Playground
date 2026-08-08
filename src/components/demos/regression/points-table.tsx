"use client";

import { useRef } from "react";
import type { Point2D } from "@/lib/ml/point";
import { quantizeRegressionCoordinate } from "@/lib/ml/regression-dataset";
import type { Locale } from "@/i18n/config";
import { getRegressionContent } from "./content";

interface PointsTableProps {
  points: Point2D[];
  /** Live update on every keystroke — does not record an undo step. */
  onChange: (points: Point2D[]) => void;
  /** Confirms the pending live edit as one undo step (call on blur). */
  onCommit: () => void;
  /** Applies and records an atomic change (add/remove a point) as one undo step. */
  onCommittedChange: (points: Point2D[]) => void;
  maxPoints: number;
  lang: Locale;
}

/**
 * Compact editable alternative to clicking individual points on the chart —
 * every point is reachable and editable by keyboard without turning the SVG
 * into hundreds of focusable nodes.
 */
export function PointsTable({ points, onChange, onCommit, onCommittedChange, maxPoints, lang }: PointsTableProps) {
  const content = getRegressionContent(lang);
  const addButtonRef = useRef<HTMLButtonElement>(null);
  const lastAddedRef = useRef<HTMLInputElement>(null);

  function updatePoint(index: number, patch: Partial<Point2D>) {
    onChange(points.map((p, i) => (i === index ? { ...p, ...patch } : p)));
  }

  function removePoint(index: number) {
    onCommittedChange(points.filter((_, i) => i !== index));
    addButtonRef.current?.focus();
  }

  function addPoint() {
    if (points.length >= maxPoints) return;
    onCommittedChange([...points, { x: 5, y: 5 }]);
    requestAnimationFrame(() => lastAddedRef.current?.focus());
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="max-h-64 overflow-x-hidden overflow-y-auto border border-border">
        <table className="w-full table-fixed text-left text-sm">
          <caption className="sr-only">{content.pointsTableCaption}</caption>
          <colgroup>
            <col className="w-[30%]" />
            <col className="w-[30%]" />
            <col className="w-[40%]" />
          </colgroup>
          <thead className="bg-surface-raised">
            <tr>
              <th scope="col" className="px-2 py-2 font-mono text-xs uppercase text-muted-foreground">
                x
              </th>
              <th scope="col" className="px-2 py-2 font-mono text-xs uppercase text-muted-foreground">
                y
              </th>
              <th scope="col" className="px-2 py-2 font-mono text-xs uppercase text-muted-foreground">
                <span className="sr-only">{content.actionsHeader}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {points.map((point, index) => (
              <tr key={index} className="border-t border-border">
                <td className="px-2 py-1.5">
                  <label className="sr-only" htmlFor={`point-x-${index}`}>
                    {content.xCoordinateLabel(index + 1)}
                  </label>
                  <input
                    id={`point-x-${index}`}
                    ref={index === points.length - 1 ? lastAddedRef : undefined}
                    type="number"
                    inputMode="decimal"
                    step={0.1}
                    value={Number(point.x.toFixed(2))}
                    onChange={(event) => {
                      const value = event.target.valueAsNumber;
                      if (Number.isFinite(value)) {
                        updatePoint(index, { x: quantizeRegressionCoordinate(value) });
                      }
                    }}
                    onBlur={onCommit}
                    className="min-w-0 w-full border border-border-strong bg-surface px-1.5 py-1 font-mono text-xs text-foreground"
                  />
                </td>
                <td className="px-2 py-1.5">
                  <label className="sr-only" htmlFor={`point-y-${index}`}>
                    {content.yCoordinateLabel(index + 1)}
                  </label>
                  <input
                    id={`point-y-${index}`}
                    type="number"
                    inputMode="decimal"
                    step={0.1}
                    value={Number(point.y.toFixed(2))}
                    onChange={(event) => {
                      const value = event.target.valueAsNumber;
                      if (Number.isFinite(value)) {
                        updatePoint(index, { y: quantizeRegressionCoordinate(value) });
                      }
                    }}
                    onBlur={onCommit}
                    className="min-w-0 w-full border border-border-strong bg-surface px-1.5 py-1 font-mono text-xs text-foreground"
                  />
                </td>
                <td className="px-2 py-1.5">
                  <button
                    type="button"
                    onClick={() => removePoint(index)}
                    aria-label={content.removePointLabel(index + 1)}
                    className="w-full border border-border-strong px-1 py-1 text-xs text-foreground hover:border-danger hover:text-danger"
                  >
                    {content.removeButton}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button
        ref={addButtonRef}
        type="button"
        onClick={addPoint}
        disabled={points.length >= maxPoints}
        className="self-start border border-border-strong px-3 py-1.5 text-sm text-foreground hover:border-accent disabled:cursor-not-allowed disabled:opacity-40"
      >
        {content.addPointButton}
      </button>
    </div>
  );
}
