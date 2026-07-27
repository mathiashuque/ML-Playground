"use client";

import type { ReactNode } from "react";
import { formatNumber, formatPercent } from "@/lib/ml/format";
import { getClassStyle } from "@/lib/ml/palette";
import type { TreeNode } from "@/lib/ml/decision-tree";

interface DecisionTreeDiagramProps {
  tree: TreeNode;
  path: TreeNode[];
}

/**
 * Vertical, indented rendering of the tree — chosen over a horizontal SVG
 * diagram so it stays legible on narrow screens via ordinary vertical
 * scroll, per `docs/decisions/0003-svg-for-small-datasets.md`'s point that
 * SVG isn't the only reasonable choice and structure like this reads fine as
 * plain markup. Nodes on the selected query's path (by object identity, not
 * recomputed) get a visible accent so "root to leaf" is traceable by eye.
 */
export function DecisionTreeDiagram({ tree, path }: DecisionTreeDiagramProps) {
  const pathSet = new Set(path);
  return (
    <div className="overflow-x-auto">
      <DecisionTreeNodeView node={tree} pathSet={pathSet} />
    </div>
  );
}

function NodeCard({ onPath, children }: { onPath: boolean; children: ReactNode }) {
  return (
    <div
      aria-current={onPath ? "step" : undefined}
      className={`border px-3 py-2 text-xs ${onPath ? "border-accent bg-accent/10" : "border-border bg-surface"}`}
    >
      {children}
    </div>
  );
}

function DecisionTreeNodeView({ node, pathSet }: { node: TreeNode; pathSet: Set<TreeNode> }) {
  const onPath = pathSet.has(node);

  if (node.type === "leaf") {
    const total = node.samples.length;
    const distribution = [...node.classCounts.entries()].sort((a, b) => a[0] - b[0]);
    return (
      <NodeCard onPath={onPath}>
        <p className="font-mono font-semibold text-foreground">Hoja · predicción: clase {node.predictedLabel}</p>
        <p className="mt-0.5 text-muted-foreground">
          Gini {formatNumber(node.gini, 3)} · n = {total}
        </p>
        {total > 0 && (
          <ul className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-muted-foreground">
            {distribution.map(([label, count]) => (
              <li key={label} className="flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="inline-block h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: getClassStyle(label).color }}
                />
                Clase {label}: {count} ({formatPercent(count / total, 0)})
              </li>
            ))}
          </ul>
        )}
      </NodeCard>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <NodeCard onPath={onPath}>
        <p className="font-mono font-semibold text-foreground">
          {node.feature} ≤ {formatNumber(node.threshold, 2)}
        </p>
        <p className="mt-0.5 text-muted-foreground">
          Gini {formatNumber(node.gini, 3)} · n = {node.sampleCount} · ganancia {formatNumber(node.gain, 3)}
        </p>
      </NodeCard>
      <div className="ml-3 flex flex-col gap-3 border-l border-border pl-3 sm:ml-4 sm:pl-4">
        <div>
          <p className="mb-1 font-mono text-[10px] uppercase tracking-wide text-muted-foreground">
            Si {node.feature} ≤ {formatNumber(node.threshold, 2)}
          </p>
          <DecisionTreeNodeView node={node.left} pathSet={pathSet} />
        </div>
        <div>
          <p className="mb-1 font-mono text-[10px] uppercase tracking-wide text-muted-foreground">
            Si {node.feature} &gt; {formatNumber(node.threshold, 2)}
          </p>
          <DecisionTreeNodeView node={node.right} pathSet={pathSet} />
        </div>
      </div>
    </div>
  );
}
