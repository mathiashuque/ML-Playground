/**
 * Accessible categorical styling for chart classes/clusters: color plus a
 * distinct marker shape, so identity never depends on color alone (colorblind
 * users, grayscale printing, low-vision zoom).
 *
 * The three colors are the first three slots of the project's validated
 * categorical palette (see `globals.css` and the dataviz skill's
 * `validate_palette.js`) — the only prefix that clears CVD and
 * normal-vision separation across *every* pair, not just adjacent ones,
 * which scatter-style charts need since any two classes can sit next to
 * each other. Demos that need more than 3 groups (K-Means with a higher k)
 * reuse shapes and rely on the numbered legend + direct labels as the
 * primary channel beyond slot 3, per this module's own docs.
 */
export type MarkerShape = "circle" | "square" | "triangle" | "diamond" | "cross" | "star";

export interface ClassStyle {
  color: string;
  shape: MarkerShape;
}

const PALETTE: ClassStyle[] = [
  { color: "var(--series-1)", shape: "circle" },
  { color: "var(--series-2)", shape: "square" },
  { color: "var(--series-3)", shape: "triangle" },
  { color: "var(--series-1)", shape: "diamond" },
  { color: "var(--series-2)", shape: "cross" },
  { color: "var(--series-3)", shape: "star" },
];

/** Only the first 3 slots are validated for all-pairs safety; see module docs. */
export const SAFE_CATEGORICAL_COUNT = 3;

/** Total distinct color+shape combinations before the palette repeats — the natural cap for any demo that assigns one style per category (e.g. K-Means's `k`). */
export const CATEGORY_STYLE_COUNT = PALETTE.length;

export function getClassStyle(index: number): ClassStyle {
  if (!Number.isSafeInteger(index) || index < 0) {
    throw new RangeError("class style index must be a non-negative safe integer");
  }
  return PALETTE[index % PALETTE.length];
}
