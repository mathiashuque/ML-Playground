import type { SortAlgorithm, SortStep } from "../types";

export const bubbleSort: SortAlgorithm = {
  key: "bubble",
  *generate(input) {
    const a = input.slice();
    const n = a.length;

    function step(
      actions: SortStep["actions"],
      meta?: SortStep["meta"],
    ): SortStep {
      return { actions, meta };
    }

    for (let end = n - 1; end > 0; end--) {
      const pass = n - end; // 1, 2, 3, ...
      yield step([], { line: "bubble.outer", pass });

      for (let i = 0; i < end; i++) {
        yield step([], { line: "bubble.inner", i, j: i, cursorIndex: i });

        yield step([{ type: "compare", i, j: i + 1 }], {
          line: "bubble.compare",
          i,
          j: i + 1,
        });

        if (a[i] > a[i + 1]) {
          [a[i], a[i + 1]] = [a[i + 1], a[i]];
          yield step([{ type: "swap", i, j: i + 1 }], {
            line: "bubble.swap",
            i,
            j: i + 1,
          });
        }
      }

      yield step([{ type: "markSorted", index: end }], {
        line: "bubble.markSorted",
      });
    }

    yield step([{ type: "markSorted", index: 0 }], {
      line: "bubble.markSorted",
    });
    yield step([{ type: "done" }], { line: "bubble.done" });
  },
};
