import type { SortAlgorithm, SortStep } from "../types";

export const bubbleSort: SortAlgorithm = {
  key: "bubble",
  *generate(input) {
    // Work on a copy so the generator can simulate operations
    const a = input.slice();
    const n = a.length;

    function step(actions: SortStep["actions"]) {
      return { actions };
    }

    for (let end = n - 1; end > 0; end--) {
      for (let i = 0; i < end; i++) {
        yield step([{ type: "compare", i, j: i + 1 }]);

        if (a[i] > a[i + 1]) {
          // Swap in the simulation array
          [a[i], a[i + 1]] = [a[i + 1], a[i]];
          yield step([{ type: "swap", i, j: i + 1 }]);
        }
      }
      yield step([{ type: "markSorted", index: end }]);
    }

    yield step([{ type: "markSorted", index: 0 }]);
    yield step([{ type: "done" }]);
  },
};
