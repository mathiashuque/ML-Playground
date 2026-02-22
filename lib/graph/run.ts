import {
  GraphEdge,
  GraphNode,
  NodeId,
} from "@/components/visualizer/graph/canvas/graphLayout";

/**
 * Graph step/action model (analogous to sorting)
 */
export type GraphAction =
  | { type: "visit"; id: NodeId }
  | { type: "unvisit"; id: NodeId }
  | { type: "frontierAdd"; id: NodeId }
  | { type: "frontierRemove"; id: NodeId }
  | { type: "setCurrent"; id?: NodeId }
  | { type: "pathAdd"; id: NodeId }
  | { type: "pathRemove"; id: NodeId }
  | { type: "clearPath" }
  | { type: "selectEdge"; edgeId: string }
  | { type: "clearSelectedEdge" }
  | { type: "done" };

export type GraphStepMeta = {
  line?: string;
  current?: NodeId;

  from?: NodeId;
  to?: NodeId;
  edgeId?: string;
  weight?: number;

  // Kruskal / MST progress (optional)
  count?: number; // edges accepted into MST so far
};

export type GraphStep = {
  actions: GraphAction[];
  meta?: GraphStepMeta;
};

export type GraphRunGraph = {
  nodes: GraphNode[];
  edges: GraphEdge[];
};

export type GraphHighlights = {
  visited: Set<NodeId>;
  frontier: Set<NodeId>;
  path: Set<NodeId>;
  current?: NodeId;

  // optional: highlight an edge (useful for Prim/Kruskal)
  selectedEdgeId?: string;
};

export type GraphMetrics = {
  steps: number;
  visits: number;
  relaxations?: number; // if you add later for shortest-path
  edgePicks?: number; // for MST
};

export type GraphRunState = {
  graph: GraphRunGraph;
  highlights: GraphHighlights;
  metrics: GraphMetrics;
  activeLine?: string;
  meta?: GraphStepMeta; // store latest meta for UI/debug
};

/**
 * Apply one GraphStep to GraphRunState (similar philosophy to sorting applyStep)
 */
export function applyGraphStep(
  state: GraphRunState,
  step: GraphStep,
): GraphRunState {
  const next: GraphRunState = {
    graph: state.graph, // graph is immutable during a run (usually)
    highlights: {
      visited: new Set(state.highlights.visited),
      frontier: new Set(state.highlights.frontier),
      path: new Set(state.highlights.path),
      current: state.highlights.current,
      selectedEdgeId: state.highlights.selectedEdgeId,
    },
    metrics: { ...state.metrics, steps: state.metrics.steps + 1 },
    activeLine: step.meta?.line ?? state.activeLine,
    meta: step.meta ?? state.meta,
  };

  // If meta contains current, it’s a nice shorthand
  if (step.meta?.current !== undefined)
    next.highlights.current = step.meta.current;

  for (const action of step.actions) {
    switch (action.type) {
      case "visit":
        next.highlights.visited.add(action.id);
        next.metrics.visits += 1;
        break;

      case "unvisit":
        next.highlights.visited.delete(action.id);
        break;

      case "frontierAdd":
        next.highlights.frontier.add(action.id);
        break;

      case "frontierRemove":
        next.highlights.frontier.delete(action.id);
        break;

      case "setCurrent":
        next.highlights.current = action.id;
        break;

      case "pathAdd":
        next.highlights.path.add(action.id);
        break;

      case "pathRemove":
        next.highlights.path.delete(action.id);
        break;

      case "clearPath":
        next.highlights.path = new Set();
        break;

      case "selectEdge":
        next.highlights.selectedEdgeId = action.edgeId;
        next.metrics.edgePicks = (next.metrics.edgePicks ?? 0) + 1;
        break;

      case "clearSelectedEdge":
        next.highlights.selectedEdgeId = undefined;
        break;

      case "done":
        // keep visited/path as-is, but ensure the run is visually “settled”
        next.highlights.frontier = new Set();
        next.highlights.current = undefined;
        next.highlights.selectedEdgeId = undefined;
        break;
    }
  }

  return {
    ...next,
    activeLine: step.meta?.line ?? next.activeLine,
    meta: step.meta ?? next.meta,
  };
}

/**
 * Deterministic RNG (same mulberry32 as your sorting utils)
 */
export function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Make a random graph (simple, deterministic, good enough for v1 visualizer)
 * - Nodes: random positions in [0.08..0.92] to avoid borders
 * - Edges: undirected by default; random weights optional
 */
export function makeGraph(
  nodeCount: number,
  seed: number,
  opts?: {
    edgeProbability?: number; // 0..1
    weighted?: boolean;
    minWeight?: number;
    maxWeight?: number;
    directed?: boolean;
  },
): GraphRunGraph {
  const rng = mulberry32(seed);

  const edgeProbability = opts?.edgeProbability ?? 0.18;
  const weighted = opts?.weighted ?? true;
  const minW = opts?.minWeight ?? 1;
  const maxW = opts?.maxWeight ?? 20;
  const directed = opts?.directed ?? false;

  const rand = (a: number, b: number) => a + (b - a) * rng();
  const randInt = (a: number, b: number) => Math.floor(rand(a, b + 1));

  const nodes: GraphNode[] = Array.from({ length: nodeCount }, (_, i) => {
    const id = String(i);
    return {
      id,
      label: String(i),
      x: rand(0.08, 0.92),
      y: rand(0.1, 0.9),
    };
  });

  const edges: GraphEdge[] = [];
  let eIdx = 0;

  // Ensure basic connectivity by building a random chain first
  for (let i = 0; i < nodeCount - 1; i++) {
    const w = weighted ? randInt(minW, maxW) : undefined;
    edges.push({
      id: `e${eIdx++}`,
      from: String(i),
      to: String(i + 1),
      directed,
      weight: w,
    });
  }

  // Add extra random edges
  for (let i = 0; i < nodeCount; i++) {
    for (let j = i + 1; j < nodeCount; j++) {
      if (rng() > edgeProbability) continue;

      // Avoid duplicating chain edges too often
      if (Math.abs(i - j) === 1 && rng() < 0.65) continue;

      const w = weighted ? randInt(minW, maxW) : undefined;
      edges.push({
        id: `e${eIdx++}`,
        from: String(i),
        to: String(j),
        directed,
        weight: w,
      });
    }
  }

  return { nodes, edges };
}

export function makeRunFromGraph(graph: GraphRunGraph): GraphRunState {
  return {
    graph,
    highlights: {
      visited: new Set(),
      frontier: new Set(),
      path: new Set(),
      current: undefined,
      selectedEdgeId: undefined,
    },
    metrics: {
      steps: 0,
      visits: 0,
      relaxations: 0,
      edgePicks: 0,
    },
    activeLine: undefined,
    meta: undefined,
  };
}
