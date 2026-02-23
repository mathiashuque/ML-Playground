"use client";

import { useMemo } from "react";
import { cn } from "@/components/navbar/utils";
import { useElementSize } from "./useElementSize";
import {
  computeRadialLayout,
  computeResponsiveGraphMetrics,
  type GraphEdge,
  type GraphNode,
  type NodeId,
} from "./graphLayout";
import { GraphLegend } from "./GraphLegend";
import { GraphSvg } from "./GraphSvg";
import { GraphSettingsPopover } from "./GraphSettingsPopover";
import { GraphResult } from "@/lib/graph/run";

export function GraphCanvas({
  nodes,
  edges,
  isDirected,
  visited,
  frontier,
  path,
  current,
  result,
  statusText,

  speed,
  setSpeed,
  nodeCount,
  setNodeCount,

  onNodeClick,
}: {
  nodes: GraphNode[];
  edges: GraphEdge[];
  isDirected: boolean;
  visited?: Set<NodeId>;
  frontier?: Set<NodeId>;
  path?: Set<NodeId>;
  current?: NodeId;
  result?: GraphResult | undefined;
  statusText?: string;

  speed: number;
  setSpeed: (ms: number) => void;
  nodeCount: number;
  setNodeCount: (n: number) => void;

  onNodeClick?: (id: NodeId) => void;
  algorithm?: "prim" | "kruskal" | "toposort" | "bfs" | "dfs";
}) {
  const { ref: stageRef, size } = useElementSize<HTMLDivElement>();

  const _visited = visited ?? new Set<NodeId>();
  const _frontier = frontier ?? new Set<NodeId>();
  const _path = path ?? new Set<NodeId>();

  const metrics = useMemo(
    () =>
      computeResponsiveGraphMetrics({
        nodeCount: nodes.length,
        edgeCount: edges.length,
        viewW: size.w,
        viewH: size.h,
      }),
    [nodes.length, edges.length, size.w, size.h],
  );
  const layoutPos = useMemo(() => {
    if (size.w <= 1 || size.h <= 1)
      return new Map<NodeId, { x: number; y: number }>();

    // Always circular for everything else
    return computeRadialLayout(nodes, {
      viewW: size.w,
      viewH: size.h,
      padding: -40,
      nodeRadius: metrics.r,
      extraPad: metrics.extraPadPx,
      radiusScale: 1.8,
    });
  }, [nodes, size.w, size.h, metrics]);

  const posById = useMemo(() => {
    const m = new Map<NodeId, { x: number; y: number; label?: string }>();
    for (const n of nodes) {
      const p = layoutPos.get(n.id);
      if (p) m.set(n.id, { ...p, label: n.label });
    }
    return m;
  }, [nodes, layoutPos]);
  const mst = result?.mst;
  const topo = result?.toposort;

  return (
    <div className="w-full rounded-2xl border border-border bg-surface p-4 flex flex-col">
      {/* Header row */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          {!!statusText && (
            <div
              className={cn(
                "inline-flex max-w-full items-center rounded-xl px-3 py-2",
                "bg-slate-900/70 text-white backdrop-blur",
                "text-xs md:text-sm font-mono",
                "ring-1 ring-white/10",
                "truncate",
              )}
              title={statusText}
            >
              {statusText}
            </div>
          )}

          {/* RESULTS (MST / Toposort) */}
          {mst?.edges?.length || topo?.order?.length ? (
            <div className="mt-2 space-y-2">
              {/* MST */}
              {mst?.edges?.length ? (
                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex items-center rounded-xl px-3 py-2 bg-slate-900/70 text-white ring-1 ring-white/10 text-xs md:text-sm font-mono">
                    MST: {mst.edges.length} edges • W={mst.totalWeight}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {mst.edges.map((e, i) => (
                      <span
                        key={`${e.edgeId}-${i}`}
                        className="rounded-lg px-2 py-1 text-xs font-mono bg-slate-100/80 dark:bg-slate-800/60 ring-1 ring-black/5 dark:ring-white/10"
                      >
                        {e.from}—{e.to}
                        {typeof e.weight === "number" ? `(${e.weight})` : ""}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}

              {/* Topological Order */}
              {topo?.order?.length ? (
                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex items-center rounded-xl px-3 py-2 bg-slate-900/70 text-white ring-1 ring-white/10 text-xs md:text-sm font-mono">
                    Topological order
                  </div>

                  {/* Option A: pretty chips */}
                  <div className="flex flex-wrap gap-2">
                    {topo.order.map((id, i) => (
                      <span
                        key={`${id}-${i}`}
                        className="rounded-lg px-2 py-1 text-xs font-mono bg-slate-100/80 dark:bg-slate-800/60 ring-1 ring-black/5 dark:ring-white/10"
                      >
                        {id}
                      </span>
                    ))}
                  </div>

                  {/* Option B: one-line arrow string (uncomment if you prefer) */}
                  {/*
                  <div
                    className="max-w-full truncate text-xs md:text-sm font-mono text-slate-700 dark:text-slate-200"
                    title={topo.order.join(" → ")}
                  >
                    {topo.order.join(" → ")}
                  </div>
                  */}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>

        <GraphSettingsPopover
          nodeCount={nodeCount}
          setNodeCount={setNodeCount}
          speed={speed}
          setSpeed={setSpeed}
        />
      </div>

      {/* SVG */}
      <div className="mt-3 flex-1 min-h-0 flex flex-col">
        <div className="flex-1 min-h-0  flex justify-center">
          <div
            ref={stageRef}
            className="w-full rounded-xl  border border-border bg-slate-50/40 dark:bg-slate-900/20"
            style={{ height: "min(420px, 100%)", minHeight: "220px" }}
          >
            <GraphSvg
              size={size}
              nodes={nodes}
              edges={edges}
              posById={posById}
              visited={_visited}
              frontier={_frontier}
              path={_path}
              current={current}
              onNodeClick={onNodeClick}
              nodeRadius={metrics.r}
              fontSize={metrics.fontSize}
              isDirected={isDirected}
            />
          </div>
        </div>
        <GraphLegend />
      </div>
    </div>
  );
}
