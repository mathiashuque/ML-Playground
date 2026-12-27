import type { SortAlgorithm, SortStep } from "../types";

export const selectionSort: SortAlgorithm = {
  key: "selection",
  *generate(input) {
    const a = input.slice();

    function step(actions: SortStep["actions"], meta?: SortStep["meta"]): SortStep {
      return { actions, meta };
    }

    const n = a.length;

    for (let i = 0; i < n; i++) {
      let min = i;

      // Start scanning for the minimum in [i..n-1]
      yield step([], {
        line: "selection.outer",
        i,
        min,
        low: i,
        high: n - 1,
        cursorIndex: i,
      });

      for (let j = i + 1; j < n; j++) {
        yield step([], {
          line: "selection.inner",
          i,
          j,
          min,
          low: i,
          high: n - 1,
          cursorIndex: j,
        });

        // Compare current min with candidate j
        yield step([{ type: "compare", i: min, j }], {
          line: "selection.compare",
          i,
          j,
          min,
          low: i,
          high: n - 1,
          cursorIndex: j,
        });

        if (a[j] < a[min]) {
          min = j;

          // New minimum found
          yield step([], {
            line: "selection.newMin",
            i,
            j,
            min,
            low: i,
            high: n - 1,
            cursorIndex: j,
          });
        }
      }

      // Swap min into position i (if needed)
      if (min !== i) {
        [a[i], a[min]] = [a[min], a[i]];

        yield step([{ type: "swap", i, j: min }], {
          line: "selection.swap",
          i,
          j: min,
          min,
          low: i,
          high: n - 1,
          cursorIndex: i,
        });
      }

      yield step([{ type: "markSorted", index: i }], {
        line: "selection.markSorted",
        i,
        min,
        low: i,
        high: n - 1,
        cursorIndex: i,
      });
    }

    yield step([{ type: "done" }], { line: "selection.done" });
  },
};