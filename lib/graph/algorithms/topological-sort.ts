import { NodeId } from "@/components/visualizer/graph/canvas/graphLayout";
import type { GraphAlgorithm } from ".";
import type { GraphStep } from "@/lib/graph/run";

export const toposort: GraphAlgorithm = {
  key: "toposort",
  *generate(graph) {
    const nodes = graph.nodes;
    const edges = graph.edges;

    const step = (
      actions: GraphStep["actions"],
      meta?: GraphStep["meta"],
    ): GraphStep => ({ actions, meta });

    if (nodes.length === 0) {
      yield step([{ type: "done" }], { line: "toposort.done" });
      return;
    }

    // Build adjacency + indegree
    const adj = new Map<NodeId, { to: NodeId; edgeId: string }[]>();
    const indeg = new Map<NodeId, number>();

    for (const n of nodes) indeg.set(n.id, 0);

    for (const e of edges) {
      const edgeId = e.id ?? `${e.from}-${e.to}`;

      // Always add forward direction
      const listF = adj.get(e.from) ?? [];
      listF.push({ to: e.to, edgeId });
      adj.set(e.from, listF);

      indeg.set(e.to, (indeg.get(e.to) ?? 0) + 1);

      // If undirected, also add reverse direction
      if (!e.directed) {
        const listR = adj.get(e.to) ?? [];
        listR.push({ to: e.from, edgeId });
        adj.set(e.to, listR);

        indeg.set(e.from, (indeg.get(e.from) ?? 0) + 1);
      }
    }

    yield step([], { line: "toposort.init" });

    // Queue of zero-indegree nodes
    const queue: NodeId[] = [];
    for (const n of nodes) {
      if ((indeg.get(n.id) ?? 0) === 0) queue.push(n.id);
    }

    // Use frontier to visualize "available to pick next"
    for (const id of queue) {
      yield step([{ type: "frontierAdd", id }], {
        line: "toposort.enqueue",
        to: id,
      });
    }

    let outCount = 0;

    while (queue.length > 0) {
      const u = queue.shift()!;

      yield step(
        [
          { type: "setCurrent", id: u },
          { type: "frontierRemove", id: u },
          { type: "visit", id: u },
          { type: "pathAdd", id: u }, // "output order" visualization
        ],
        { line: "toposort.pick", current: u },
      );

      outCount++;

      for (const { to: v, edgeId } of adj.get(u) ?? []) {
        // Highlight edge being processed
        yield step([{ type: "selectEdge", edgeId }], {
          line: "toposort.processEdge",
          from: u,
          to: v,
          edgeId,
        });

        const nextDeg = (indeg.get(v) ?? 0) - 1;
        indeg.set(v, nextDeg);

        yield step([{ type: "clearSelectedEdge" }], {
          line: "toposort.decrement",
          from: u,
          to: v,
        });

        if (nextDeg === 0) {
          queue.push(v);
          yield step([{ type: "frontierAdd", id: v }], {
            line: "toposort.enqueue",
            from: u,
            to: v,
          });
        }
      }

      yield step([], { line: "toposort.loop" });
    }

    if (outCount !== nodes.length) {
      // Cycle detected (or undirected-only edges were ignored)
      yield step([{ type: "done" }], { line: "toposort.cycle" });
      return;
    }

    yield step([{ type: "setCurrent", id: undefined }], {
      line: "toposort.done",
    });
    yield step([{ type: "done" }], { line: "toposort.done" });
  },
};
