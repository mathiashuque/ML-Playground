import type { SortAlgorithm, SortStep } from "../types";

export const bubbleSort: SortAlgorithm = {
  key: "bubble",
  *generate(input) {
    const a = input.slice();
    const n = a.length;

    function step(actions: SortStep["actions"], line?: string): SortStep {
      return { actions, meta: line ? { line } : undefined };
    }

    for (let end = n - 1; end > 0; end--) {
      yield step([], "bubble.outer"); // highlight outer loop line

      for (let i = 0; i < end; i++) {
        yield step([], "bubble.inner"); // highlight inner loop line

        yield step([{ type: "compare", i, j: i + 1 }], "bubble.compare");

        if (a[i] > a[i + 1]) {
          [a[i], a[i + 1]] = [a[i + 1], a[i]];
          yield step([{ type: "swap", i, j: i + 1 }], "bubble.swap");
        }
      }

      yield step([{ type: "markSorted", index: end }], "bubble.markSorted");
    }

    yield step([{ type: "markSorted", index: 0 }], "bubble.markSorted");
    yield step([{ type: "done" }], "bubble.done");
  },
};
