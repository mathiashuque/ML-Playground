import type { LabeledPoint2D } from "./point";

/**
 * Fisher's Iris flower dataset (Fisher, R.A., 1936, "The use of multiple
 * measurements in taxonomic problems", Annals of Eugenics 7(2): 179-188),
 * as commonly redistributed by the UCI Machine Learning Repository
 * (https://archive.ics.uci.edu/dataset/53/iris) and R's built-in `datasets::iris`.
 * The measurements themselves are a public-domain historical dataset with no
 * usage restrictions; this file only carries the two features needed for a
 * 2D scatter plot.
 *
 * Reduced here to petal length (`x`, cm) and petal width (`y`, cm) — the two
 * most class-separating of the dataset's four original measurements (sepal
 * length, sepal width, petal length, petal width) and the pair most commonly
 * plotted together for this reason. `label` is the species: 0 = setosa,
 * 1 = versicolor, 2 = virginica, 50 real specimens each, in the dataset's
 * original order.
 *
 * Transcribed from the well-known published table rather than fetched live
 * (no network access at authoring time) — if exact per-row precision matters
 * for a downstream use, cross-check against the canonical UCI CSV linked
 * above.
 */
export const IRIS_CLASS_LABELS = ["Setosa", "Versicolor", "Virginica"] as const;

const SETOSA_PETALS: [number, number][] = [
  [1.4, 0.2], [1.4, 0.2], [1.3, 0.2], [1.5, 0.2], [1.4, 0.2],
  [1.7, 0.4], [1.4, 0.3], [1.5, 0.2], [1.4, 0.2], [1.5, 0.1],
  [1.5, 0.2], [1.6, 0.2], [1.4, 0.1], [1.1, 0.1], [1.2, 0.2],
  [1.5, 0.4], [1.3, 0.4], [1.4, 0.3], [1.7, 0.3], [1.5, 0.3],
  [1.7, 0.2], [1.5, 0.4], [1.0, 0.2], [1.7, 0.5], [1.9, 0.2],
  [1.6, 0.2], [1.6, 0.4], [1.5, 0.2], [1.4, 0.2], [1.6, 0.2],
  [1.6, 0.2], [1.5, 0.4], [1.5, 0.1], [1.4, 0.2], [1.5, 0.2],
  [1.2, 0.2], [1.3, 0.2], [1.4, 0.1], [1.3, 0.2], [1.5, 0.2],
  [1.3, 0.3], [1.3, 0.3], [1.3, 0.2], [1.6, 0.6], [1.9, 0.4],
  [1.4, 0.3], [1.6, 0.2], [1.4, 0.2], [1.5, 0.2], [1.4, 0.2],
];

const VERSICOLOR_PETALS: [number, number][] = [
  [4.7, 1.4], [4.5, 1.5], [4.9, 1.5], [4.0, 1.3], [4.6, 1.5],
  [4.5, 1.3], [4.7, 1.6], [3.3, 1.0], [4.6, 1.3], [3.9, 1.4],
  [3.5, 1.0], [4.2, 1.5], [4.0, 1.0], [4.7, 1.4], [3.6, 1.3],
  [4.4, 1.4], [4.5, 1.5], [4.1, 1.0], [4.5, 1.5], [3.9, 1.1],
  [4.8, 1.8], [4.0, 1.3], [4.9, 1.5], [4.7, 1.2], [4.3, 1.3],
  [4.4, 1.4], [4.8, 1.4], [5.0, 1.7], [4.5, 1.5], [3.5, 1.0],
  [3.8, 1.1], [3.7, 1.0], [3.9, 1.2], [5.1, 1.6], [4.5, 1.5],
  [4.5, 1.6], [4.7, 1.5], [4.4, 1.3], [4.1, 1.3], [4.0, 1.3],
  [4.4, 1.2], [4.6, 1.4], [4.0, 1.2], [3.3, 1.0], [4.2, 1.3],
  [4.2, 1.2], [4.2, 1.3], [4.3, 1.3], [3.0, 1.1], [4.1, 1.3],
];

const VIRGINICA_PETALS: [number, number][] = [
  [6.0, 2.5], [5.1, 1.9], [5.9, 2.1], [5.6, 1.8], [5.8, 2.2],
  [6.6, 2.1], [4.5, 1.7], [6.3, 1.8], [5.8, 1.8], [6.1, 2.5],
  [5.1, 2.0], [5.3, 1.9], [5.5, 2.1], [5.0, 2.0], [5.1, 2.4],
  [5.3, 2.3], [5.5, 1.8], [6.7, 2.2], [6.9, 2.3], [5.0, 1.5],
  [5.7, 2.3], [4.9, 2.0], [6.7, 2.0], [4.9, 1.8], [5.7, 2.1],
  [6.0, 1.8], [4.8, 1.8], [4.9, 1.8], [5.6, 2.1], [5.8, 1.6],
  [6.1, 1.9], [6.4, 2.0], [5.6, 2.2], [5.1, 1.5], [5.6, 1.4],
  [6.1, 2.3], [5.6, 2.4], [5.5, 1.8], [4.8, 1.8], [5.4, 2.1],
  [5.6, 2.4], [5.1, 2.3], [5.1, 1.9], [5.9, 2.3], [5.7, 2.5],
  [5.2, 2.3], [5.0, 1.9], [5.2, 2.0], [5.4, 2.3], [5.1, 1.8],
];

function toLabeledPoints(pairs: [number, number][], label: number): LabeledPoint2D[] {
  return pairs.map(([x, y]) => ({ x, y, label }));
}

export const IRIS_PETAL_DATASET: LabeledPoint2D[] = [
  ...toLabeledPoints(SETOSA_PETALS, 0),
  ...toLabeledPoints(VERSICOLOR_PETALS, 1),
  ...toLabeledPoints(VIRGINICA_PETALS, 2),
];
