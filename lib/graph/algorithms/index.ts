import type { GraphStep } from "@/lib/graph/run";
import { prim } from "./prism";
import {
  GraphEdge,
  GraphNode,
} from "@/components/visualizer/graph/canvas/graphLayout";
import { kruskal } from "./kruskal";
import { toposort } from "./topological-sort";

export type GraphRunGraph = {
  nodes: GraphNode[];
  edges: GraphEdge[];
};

export type GraphAlgorithm = {
  key: string;
  generate: (graph: GraphRunGraph) => Generator<GraphStep, void, void>;
};

// import your algorithms here

const GRAPH_ALGOS: Record<string, GraphAlgorithm> = {
  prim,
  kruskal,
  "topological-sort": toposort,
};

export function getGraphAlgorithm(key: string): GraphAlgorithm {
  const algo = GRAPH_ALGOS[key];
  if (!algo) {
    // fall back to prim so the app doesn't hard-crash on missing key
    console.warn(
      `[getGraphAlgorithm] Unknown key "${key}", falling back to "prim"`,
    );
    return prim;
  }
  return algo;
}
