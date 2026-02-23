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

    // Build adjacency + indegree (DIRECTED ONLY)
    const adj = new Map<NodeId, { to: NodeId; edgeId: string }[]>();
    const indeg = new Map<NodeId, number>();

    for (const n of nodes) indeg.set(n.id, 0);

    for (const e of edges) {
      // Toposort is defined for directed graphs.
      // If the UI allows undirected edges, ignore them here.
      if (!e.directed) continue;

      const edgeId = e.id ?? `${e.from}-${e.to}`;

      const list = adj.get(e.from) ?? [];
      list.push({ to: e.to, edgeId });
      adj.set(e.from, list);

      indeg.set(e.to, (indeg.get(e.to) ?? 0) + 1);
    }

    yield step([], { line: "toposort.init" });

    // Queue of zero-indegree nodes
    const queue: NodeId[] = [];
    for (const n of nodes) {
      if ((indeg.get(n.id) ?? 0) === 0) queue.push(n.id);
    }

    // Visualize "available to pick next"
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

          // keep this if you like the canvas highlight
          { type: "pathAdd", id: u },

          // ✅ this is the real ordered result
          { type: "toposortPush", id: u },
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

    // If we didn't output all nodes => cycle exists (in directed subgraph)
    if (outCount !== nodes.length) {
      yield step([{ type: "done" }], { line: "toposort.cycle" });
      return;
    }

    yield step([{ type: "setCurrent", id: undefined }], {
      line: "toposort.done",
    });
    yield step([{ type: "done" }], { line: "toposort.done" });
  },
};
