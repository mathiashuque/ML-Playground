import { GraphEdge, GraphNode, NodeId } from "@/components/visualizer/graph/canvas/graphLayout";
import type { useTranslations } from "next-intl";

// Keep this type local so you can call describe() from components without importing UI state types.
export type DescribeGraphRun = {
  activeLine?: string;
  graph: { nodes: GraphNode[]; edges: GraphEdge[] };
  highlights: {
    visited?: Set<NodeId>;
    frontier?: Set<NodeId>;
    path?: Set<NodeId>;
    current?: NodeId;
    selectedEdgeId?: string;
  };
  meta?: Record<string, unknown>;
};

type TGraphs = ReturnType<typeof useTranslations<"graphs">>;

function getStepName(activeLine: string): string {
  return activeLine.includes(".") ? activeLine.split(".").pop()! : activeLine;
}

function getStatusKey(algorithmKey: string, activeLine: string): string {
  const stepName = getStepName(activeLine);
  return `algorithms.${algorithmKey}.status.${stepName}`;
}

export function safeT(
  t: TGraphs,
  key: string,
  vars: Record<string, unknown>,
  fallbackKey = "status.processing",
) {
  try {
    const raw = t.raw(key);

    if (typeof raw === "string") {
      const needed = Array.from(raw.matchAll(/\{(\w+)\}/g)).map((m) => m[1]);

      const missing = needed.filter((name) => vars[name] == null);
      if (missing.length) {
        console.debug("[graph status missing vars]", { key, missing, vars, raw });
      }

      const picked: Record<string, string | number | Date> = {};
      for (const name of needed) {
        picked[name] = (vars[name] ?? "…") as string | number | Date;
      }

      return t(key, picked);
    }

    return t(key, vars as Record<string, string | number | Date>);
  } catch {
    return t(fallbackKey);
  }
}

function stringFromMeta(meta: DescribeGraphRun["meta"], key: string): string | undefined {
  const v = meta?.[key];
  return typeof v === "string" ? v : undefined;
}

function numberFromMeta(meta: DescribeGraphRun["meta"], key: string): number | undefined {
  const v = meta?.[key];
  return typeof v === "number" ? v : undefined;
}

function addIfStr(
  vars: Record<string, string | number | Date>,
  meta: DescribeGraphRun["meta"],
  key: string,
) {
  const v = stringFromMeta(meta, key);
  if (v !== undefined) vars[key] = v;
}

function addIfNum(
  vars: Record<string, string | number | Date>,
  meta: DescribeGraphRun["meta"],
  key: string,
) {
  const v = numberFromMeta(meta, key);
  if (v !== undefined) vars[key] = v;
}

function edgeById(edges: GraphEdge[], edgeId?: string) {
  if (!edgeId) return undefined;
  return edges.find((e) => (e.id ?? "") === edgeId);
}

function extractVars(run: DescribeGraphRun): Record<string, string | number | Date> {
  const { graph, highlights, meta } = run;

  const vars: Record<string, string | number | Date> = {};

  // Common meta vars you’ll likely use in translations
  addIfStr(vars, meta, "from");
  addIfStr(vars, meta, "to");
  addIfStr(vars, meta, "edgeId");
  addIfNum(vars, meta, "weight");
  addIfNum(vars, meta, "dist");
  addIfNum(vars, meta, "newDist");
  addIfNum(vars, meta, "iter");
  addIfNum(vars, meta, "k");

  // Derived: current node
  if (highlights.current) vars.current = highlights.current;

  // Derived: counts (nice for generic statuses)
  vars.visitedCount = highlights.visited?.size ?? 0;
  vars.frontierCount = highlights.frontier?.size ?? 0;
  vars.pathCount = highlights.path?.size ?? 0;
  vars.nodeCount = graph.nodes.length;
  vars.edgeCount = graph.edges.length;

  // Selected edge details (useful for Prim/Kruskal)
  const selectedId = highlights.selectedEdgeId ?? stringFromMeta(meta, "edgeId");
  if (selectedId) {
    vars.edgeId = selectedId;

    const e = edgeById(graph.edges, selectedId);
    if (e) {
      vars.u = e.from;
      vars.v = e.to;
      if (typeof e.weight === "number") vars.w = e.weight;
      vars.directed = e.directed ? "true" : "false";
    }
  }

  // If meta had from/to, expose also as u/v for convenience
  if (vars.u == null && typeof vars.from === "string") vars.u = vars.from;
  if (vars.v == null && typeof vars.to === "string") vars.v = vars.to;

  return vars;
}

export function describeGraphStatus(
  t: TGraphs,
  algorithmKey: string,
  run: DescribeGraphRun,
) {
  if (!run.activeLine) return t("status.waiting");

  const key = getStatusKey(algorithmKey, run.activeLine);
  const vars = extractVars(run);

  return safeT(t, key, vars);
}