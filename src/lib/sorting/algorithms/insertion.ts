import type { SortAlgorithm, SortStep } from "../types";

export const insertionSort: SortAlgorithm = {
  key: "insertion",
  *generate(input) {
    const a = input.slice();

    function step(actions: SortStep["actions"], meta?: SortStep["meta"]): SortStep {
      return { actions, meta };
    }

    const n = a.length;

    // Mark the first element as sorted (sorted prefix length = 1)
    if (n > 0) {
      yield step([{ type: "markSorted", index: 0 }], {
        line: "insertion.markSorted",
        sortedUntil: 0,
      });
    }

    for (let i = 1; i < n; i++) {
      const key = a[i];

      // "Pick up" the key from position i
      yield step([], {
        line: "insertion.pickKey",
        i,
        key,
        cursorIndex: i,
      });

      let j = i - 1;

      // Compare/shift larger elements to the right
      while (j >= 0) {
        yield step([{ type: "compare", i: j, j: j + 1 }], {
          line: "insertion.compare",
          i: j,
          j: j + 1,
          key,
          cursorIndex: j,
        });

        if (a[j] <= key) break;

        // shift a[j] -> a[j+1]
        a[j + 1] = a[j];
        yield step([{ type: "write", index: j + 1, value: a[j] }], {
          line: "insertion.shiftRight",
          from: j,
          to: j + 1,
          index: j + 1,
          value: a[j],
          key,
          cursorIndex: j + 1,
        });

        j--;
      }

      // insert key at j+1
      a[j + 1] = key;
      yield step([{ type: "write", index: j + 1, value: key }], {
        line: "insertion.insertKey",
        index: j + 1,
        value: key,
        key,
        i,
        j: j + 1,
        cursorIndex: j + 1,
      });

      // Mark the sorted prefix up to i
      yield step([{ type: "markSorted", index: i }], {
        line: "insertion.markSorted",
        sortedUntil: i,
      });
    }

    yield step([{ type: "done" }], { line: "insertion.done" });
  },
};