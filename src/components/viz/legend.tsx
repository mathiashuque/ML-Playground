import type { MarkerShape } from "@/lib/ml/palette";
import { Marker } from "./marker";

export interface LegendItem {
  color: string;
  shape: MarkerShape;
  label: string;
}

/**
 * Always shown alongside any chart with 2+ classes/series — identity must
 * never rely on color-matching alone. Text uses the standard muted-foreground
 * ink token, never the series color, per the dataviz mark spec.
 */
export function Legend({ items }: { items: LegendItem[] }) {
  if (items.length === 0) {
    return null;
  }

  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-2">
          <svg width={16} height={16} viewBox="0 0 16 16" aria-hidden="true">
            <Marker x={8} y={8} shape={item.shape} color={item.color} size={5} />
          </svg>
          {item.label}
        </li>
      ))}
    </ul>
  );
}
