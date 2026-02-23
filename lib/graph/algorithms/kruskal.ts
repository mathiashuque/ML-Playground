import type { GraphAlgorithm } from ".";
import type { GraphStep } from "@/lib/graph/run";
import type { NodeId } from "@/components/visualizer/graph/canvas/graphLayout";

type EdgePick = {
  from: NodeId;
  to: NodeId;
  edgeId: string;
  weight: number;
};

class DSU {
  private parent = new Map<NodeId, NodeId>();
  private rank = new Map<NodeId, number>();

  constructor(ids: NodeId[]) {
    for (const id of ids) {
      this.parent.set(id, id);
      this.rank.set(id, 0);
    }
  }

  find(x: NodeId): NodeId {
    const p = this.parent.get(x);
    if (p === undefined) return x;
    if (p === x) return x;
    const root = this.find(p);
    this.parent.set(x, root);
    return root;
  }

  union(a: NodeId, b: NodeId): boolean {
    let ra = this.find(a);
    let rb = this.find(b);
    if (ra === rb) return false;

    const rka = this.rank.get(ra) ?? 0;
    const rkb = this.rank.get(rb) ?? 0;

    if (rka < rkb) [ra, rb] = [rb, ra];
    this.parent.set(rb, ra);
    if (rka === rkb) this.rank.set(ra, rka + 1);
    return true;
  }
}

export const kruskal: GraphAlgorithm = {
  key: "kruskal",
  *generate(graph) {
    const nodes = graph.nodes;
    const edges = graph.edges;

    const step = (
      actions: GraphStep["actions"],
      meta?: GraphStep["meta"],
    ): GraphStep => ({ actions, meta });

    if (nodes.length === 0) {
      yield step([{ type: "done" }], { line: "kruskal.done" });
      return;
    }

    const ids = nodes.map((n) => n.id);
    const dsu = new DSU(ids);

    // Treat as undirected for MST. If your app allows directed edges,
    // Kruskal for MST typically ignores direction.
    const picks: EdgePick[] = edges.map((e) => ({
      from: e.from,
      to: e.to,
      edgeId: e.id ?? `${e.from}-${e.to}`,
      weight: typeof e.weight === "number" ? e.weight : 1,
    }));

    yield step([], { line: "kruskal.init" });

    picks.sort((a, b) => a.weight - b.weight);
    yield step([], { line: "kruskal.sort" });

    let edgesAccepted = 0;

    for (const e of picks) {
      if (edgesAccepted >= nodes.length - 1) break;

      // highlight the edge being considered
      yield step([{ type: "selectEdge", edgeId: e.edgeId }], {
        line: "kruskal.consider",
        from: e.from,
        to: e.to,
        edgeId: e.edgeId,
        weight: e.weight,
      });

      const merged = dsu.union(e.from, e.to);

      if (merged) {
        edgesAccepted++;

        // We don’t have “pathAddEdge”, so we add endpoints to MST highlight.
        // This still gives a clear “MST is growing” effect in your existing renderer.
        yield step(
          [
            { type: "visit", id: e.from },
            { type: "visit", id: e.to },
            { type: "pathAdd", id: e.from },
            { type: "pathAdd", id: e.to },
            { type: "selectEdge", edgeId: e.edgeId }, // optional, for highlight
            {
              type: "mstAddEdge",
              edgeId: e.edgeId,
              from: e.from,
              to: e.to,
              weight: e.weight,
            },
          ],
          {
            line: "kruskal.add",
            from: e.from,
            to: e.to,
            edgeId: e.edgeId,
            weight: e.weight,
            count: edgesAccepted,
          },
        );
      } else {
        yield step([], {
          line: "kruskal.skip",
          from: e.from,
          to: e.to,
          edgeId: e.edgeId,
          weight: e.weight,
        });
      }

      yield step([{ type: "clearSelectedEdge" }], { line: "kruskal.loop" });
    }

    yield step([{ type: "done" }], { line: "kruskal.done" });
  },
};
