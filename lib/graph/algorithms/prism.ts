import { GraphEdge, NodeId } from "@/components/visualizer/graph/canvas/graphLayout";
import type { GraphAlgorithm } from ".";
import type { GraphStep } from "@/lib/graph/run";

export const prim: GraphAlgorithm = {
  key: "prim",
  *generate(graph) {
    const nodes = graph.nodes;
    const edges = graph.edges;

    const step = (actions: GraphStep["actions"], meta?: GraphStep["meta"]): GraphStep => ({
      actions,
      meta,
    });

    if (nodes.length === 0) {
      yield step([{ type: "done" }], { line: "prim.done" });
      return;
    }

    const adj = new Map<NodeId, { to: NodeId; edgeId: string; weight: number }[]>();

    const pushAdj = (from: NodeId, to: NodeId, e: GraphEdge) => {
      const edgeId = e.id ?? `${e.from}-${e.to}`;
      const weight = typeof e.weight === "number" ? e.weight : 1;
      const list = adj.get(from) ?? [];
      list.push({ to, edgeId, weight });
      adj.set(from, list);
    };

    for (const e of edges) {
      pushAdj(e.from, e.to, e);
      if (!e.directed) pushAdj(e.to, e.from, e);
    }

    const start: NodeId = nodes[0].id;

    const inMST = new Set<NodeId>();
    const frontier = new Set<NodeId>();

    yield step(
      [
        { type: "setCurrent", id: start },
        { type: "visit", id: start },
        { type: "pathAdd", id: start },
      ],
      { line: "prim.init", current: start },
    );

    inMST.add(start);

    for (const nb of adj.get(start) ?? []) {
      if (!inMST.has(nb.to)) frontier.add(nb.to);
    }

    for (const id of frontier) {
      yield step([{ type: "frontierAdd", id }], {
        line: "prim.frontierInit",
        from: start,
        to: id,
      });
    }

    while (inMST.size < nodes.length) {
      yield step([], { line: "prim.searchMin" });

      let best:
        | { from: NodeId; to: NodeId; edgeId: string; weight: number }
        | undefined;

      for (const u of inMST) {
        for (const e of adj.get(u) ?? []) {
          if (inMST.has(e.to)) continue;

          yield step([{ type: "selectEdge", edgeId: e.edgeId }], {
            line: "prim.considerEdge",
            from: u,
            to: e.to,
            edgeId: e.edgeId,
            weight: e.weight,
          });

          if (!best || e.weight < best.weight) {
            best = { from: u, to: e.to, edgeId: e.edgeId, weight: e.weight };
            yield step([{ type: "selectEdge", edgeId: e.edgeId }], {
              line: "prim.newBest",
              from: u,
              to: e.to,
              edgeId: e.edgeId,
              weight: e.weight,
            });
          }
        }
      }

      if (!best) {
        yield step([{ type: "clearSelectedEdge" }, { type: "done" }], {
          line: "prim.disconnected",
        });
        return;
      }

      const v = best.to;

      yield step(
        [
          { type: "setCurrent", id: v },
          { type: "selectEdge", edgeId: best.edgeId },
        ],
        {
          line: "prim.pickEdge",
          from: best.from,
          to: v,
          edgeId: best.edgeId,
          weight: best.weight,
          current: v,
        },
      );

      inMST.add(v);

      yield step(
        [
          { type: "visit", id: v },
          { type: "pathAdd", id: v },
          { type: "frontierRemove", id: v },
        ],
        {
          line: "prim.addNode",
          from: best.from,
          to: v,
          edgeId: best.edgeId,
          weight: best.weight,
          current: v,
        },
      );

      frontier.delete(v);

      for (const nb of adj.get(v) ?? []) {
        if (inMST.has(nb.to)) continue;

        const wasNew = !frontier.has(nb.to);
        frontier.add(nb.to);

        if (wasNew) {
          yield step([{ type: "frontierAdd", id: nb.to }], {
            line: "prim.frontierAdd",
            from: v,
            to: nb.to,
          });
        }
      }

      yield step([{ type: "clearSelectedEdge" }], { line: "prim.clearSelection" });
    }

    yield step([{ type: "setCurrent", id: undefined }], { line: "prim.finish" });
    yield step([{ type: "done" }], { line: "prim.done" });
  },
};