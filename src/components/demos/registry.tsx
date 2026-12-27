import type { Demo } from "@/types/demo";
import type { Locale } from "@/i18n/config";
import { RegressionDemoPage } from "./regression/regression-demo-page";
import { KnnDemoPage } from "./knn/knn-demo-page";
import { DecisionTreeDemoPage } from "./decision-tree/decision-tree-demo-page";
import { LogisticRegressionDemoPage } from "./regresion-logistica/logistic-regression-demo-page";
import { KMeansDemoPage } from "./k-means/k-means-demo-page";
import { TfidfDemoPage } from "./tfidf/tfidf-demo-page";
import { createVisualizerDemoPage } from "@/components/visualizer/visualizer-demo-page";

export type DemoPageComponent = (props: {
  demo: Demo;
  searchParams: URLSearchParams;
  lang: Locale;
}) => React.ReactNode;

/**
 * Maps a demo's slug to the Server Component that renders its real,
 * implemented experience. A slug with `status: "disponible"` in
 * `src/data/demos.ts` but missing here would be a data/registry mismatch —
 * the detail page treats that as a bug, not a placeholder.
 */
export const demoPageRegistry: Record<string, DemoPageComponent> = {
  "bubble-sort": createVisualizerDemoPage("sorting", "bubble"),
  "selection-sort": createVisualizerDemoPage("sorting", "selection"),
  "insertion-sort": createVisualizerDemoPage("sorting", "insertion"),
  "merge-sort": createVisualizerDemoPage("sorting", "merge"),
  "quick-sort": createVisualizerDemoPage("sorting", "quick"),
  "heap-sort": createVisualizerDemoPage("sorting", "heap"),
  bfs: createVisualizerDemoPage("pathfinding", "bfs"),
  dfs: createVisualizerDemoPage("pathfinding", "dfs"),
  dijkstra: createVisualizerDemoPage("pathfinding", "dijkstra"),
  astar: createVisualizerDemoPage("pathfinding", "astar"),
  prim: createVisualizerDemoPage("graphs", "prim"),
  kruskal: createVisualizerDemoPage("graphs", "kruskal"),
  "topological-sort": createVisualizerDemoPage("graphs", "topological-sort"),
  "regresion-lineal": RegressionDemoPage,
  knn: KnnDemoPage,
  "arbol-decision": DecisionTreeDemoPage,
  "regresion-logistica": LogisticRegressionDemoPage,
  "k-means": KMeansDemoPage,
  "tfidf-similitud": TfidfDemoPage,
};
