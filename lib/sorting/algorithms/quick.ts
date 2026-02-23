import type { SortAlgorithm, SortStep } from "../types";

export const quickSort: SortAlgorithm = {
  key: "quick",
  *generate(input) {
    const a = input.slice();

    function step(
      actions: SortStep["actions"],
      meta?: SortStep["meta"],
    ): SortStep {
      return { actions, meta };
    }

    function* partition(
      low: number,
      high: number,
    ): Generator<SortStep, number, void> {
      const pivotIndex = high;
      const pivotValue = a[pivotIndex];

      yield step([], {
        line: "quick.choosePivot",
        i: low - 1,
        j: low,
        cursorIndex: pivotIndex,
        pivotIndex,
        pivotValue,
        low,
        high,
      });

      let i = low - 1;

      yield step([], {
        line: "quick.initI",
        i,
        pivotIndex,
        pivotValue,
        low,
        high,
      });

      for (let j = low; j < high; j++) {
        // show pointers (i boundary, j cursor) + pivot separately
        yield step([], {
          line: "quick.loopJ",
          i,
          j, // ✅ actual scanning j
          pivotIndex,
          pivotValue,
          low,
          high,
        });

        yield step([{ type: "compare", i: j, j: pivotIndex }], {
          line: "quick.compare",
          i,
          j, // ✅ actual scanning j
          pivotIndex,
          pivotValue,
          low,
          high,
        });

        if (a[j] < pivotValue) {
          const prevI = i;
          i++;

          // ✅ show i++ even if no swap happens
          yield step([], {
            line: "quick.incI",
            prevI,
            i,
            j,
            low,
            high,
            pivotIndex,
            pivotValue,
          });

          if (i !== j) {
            [a[i], a[j]] = [a[j], a[i]];

            yield step([{ type: "swap", i, j }], {
              line: "quick.swap",
              prevI,
              i,
              j,
              low,
              high,
              pivotIndex,
              pivotValue,
            });
          }
        }
      }

      const p = i + 1;

      // Put pivot in its final place
      if (p !== pivotIndex) {
        [a[p], a[pivotIndex]] = [a[pivotIndex], a[p]];
        yield step([{ type: "swap", i: p, j: pivotIndex }], {
          line: "quick.swapPivot",
          i: p,
          j: pivotIndex,
          pivotIndex,
          pivotValue,
        });
      }

      yield step([{ type: "markSorted", index: p }], {
        line: "quick.markSorted",
        i: p,
        j: p,
        pivotIndex: p,
        pivotValue,
      });

      return p;
    }

    function* quicksort(
      low: number,
      high: number,
    ): Generator<SortStep, void, void> {
      if (low > high) return;

      // Single element is already sorted
      if (low === high) {
        const pivotValue = a[low];
        yield step([{ type: "markSorted", index: low }], {
          line: "quick.markSorted",
          i: low,
          j: low,
          pivotIndex: low,
          pivotValue,
        });
        return;
      }

      //yield step([], { line: "quick.recurse", i: low, j: high });

      const p: number = yield* partition(low, high);

      // Left side
      if (low <= p - 1) {
        yield step([], { line: "quick.recurseLeft", i: low, j: p - 1 });
        yield* quicksort(low, p - 1);
      }

      // Right side
      if (p + 1 <= high) {
        yield step([], { line: "quick.recurseRight", i: p + 1, j: high });
        yield* quicksort(p + 1, high);
      }
    }

    yield* quicksort(0, a.length - 1);
    yield step([{ type: "done" }], { line: "quick.done" });
  },
};
