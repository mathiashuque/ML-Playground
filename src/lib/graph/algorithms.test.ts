import { describe, expect, it } from "vitest";
import { getGraphAlgorithm } from "@/lib/graph/algorithms";
import { applyGraphStep, makeGraph, makeRunFromGraph } from "@/lib/graph/run";

const KEYS = ["prim", "kruskal", "topological-sort"];
const graphFor = (key: string, seed = 1337) =>
  makeGraph(8, seed, { directed: key === "topological-sort" });

function run(key: string, seed?: number) {
  const graph = graphFor(key, seed);
  const steps = [...getGraphAlgorithm(key).generate(graph)];
  const state = steps.reduce(applyGraphStep, makeRunFromGraph(graph));
  return { graph, steps, result: state.result! };
}

describe.each(KEYS)("%s", (key) => {
  it("emits the recorded steps", () => {
    expect(run(key).steps.map((step) => JSON.stringify(step))).toMatchSnapshot();
  });
});

describe("minimum spanning trees", () => {
  it.each([1337, 1, 2, 3])("prim and kruskal agree (seed %i)", (seed) => {
    const prim = run("prim", seed).result.mst!;
    const kruskal = run("kruskal", seed).result.mst!;
    expect(prim.edges).toHaveLength(7);
    expect(kruskal.edges).toHaveLength(7);
    expect(prim.totalWeight).toBe(kruskal.totalWeight);
  });
});

describe("topological sort", () => {
  it("places every edge's source before its target", () => {
    const { graph, result } = run("topological-sort");
    const { order } = result.toposort!;
    expect(order).toHaveLength(graph.nodes.length);
    for (const edge of graph.edges) {
      expect(order.indexOf(edge.from)).toBeLessThan(order.indexOf(edge.to));
    }
  });
});
