import type { SortAlgorithm, SortStep } from "../types";

export const mergeSort: SortAlgorithm = {
  key: "merge",
  *generate(input) {
    const a = input.slice();

    function step(actions: SortStep["actions"], meta?: SortStep["meta"]): SortStep {
      return { actions, meta };
    }

    function* merge(low: number, mid: number, high: number): Generator<SortStep, void, void> {
      const left = a.slice(low, mid + 1);
      const right = a.slice(mid + 1, high + 1);

      yield step([], { line: "merge.mergeStart", low, mid, high, midPlus: mid + 1 });

      let i = 0;
      let j = 0;
      let k = low;

      while (i < left.length && j < right.length) {
        yield step([{ type: "compare", i: low + i, j: mid + 1 + j }], {
          line: "merge.compare",
          low,
          mid,
          high,
          a: left[i],
          b: right[j],
          i: low + i,
          j: mid + 1 + j,
          cursorIndex: k,
        });

        if (left[i] <= right[j]) {
          a[k] = left[i];
          yield step([{ type: "write", index: k, value: left[i], from: "left" }], {
            line: "merge.write",
            index: k,
            value: left[i],
            low,
            mid,
            high,
            cursorIndex: k,
          });
          i++;
        } else {
          a[k] = right[j];
          yield step([{ type: "write", index: k, value: right[j], from: "right" }], {
            line: "merge.write",
            index: k,
            value: right[j],
            low,
            mid,
            high,
            cursorIndex: k,
          });
          j++;
        }
        k++;
      }

      while (i < left.length) {
        a[k] = left[i];
        yield step([{ type: "write", index: k, value: left[i], from: "left" }], {
          line: "merge.write",
          index: k,
          value: left[i],
          low,
          mid,
          high,
          cursorIndex: k,
        });
        i++;
        k++;
      }

      while (j < right.length) {
        a[k] = right[j];
        yield step([{ type: "write", index: k, value: right[j], from: "right" }], {
          line: "merge.write",
          index: k,
          value: right[j],
          low,
          mid,
          high,
          cursorIndex: k,
        });
        j++;
        k++;
      }

      yield step([], { line: "merge.mergeDone", low, mid, high });
    }

    function* mergesort(low: number, high: number): Generator<SortStep, void, void> {
      if (low > high) return;

      if (low === high) {
        yield step([{ type: "markSorted", index: low }], {
          line: "merge.mergeDone",
          low,
          high,
          cursorIndex: low,
        });
        return;
      }

      yield step([], { line: "merge.split", low, high });

      const mid = Math.floor((low + high) / 2);

      yield step([], { line: "merge.recurseLeft", low, mid, high });
      yield* mergesort(low, mid);

      yield step([], { line: "merge.recurseRight", low, mid, high, midPlus: mid + 1 });
      yield* mergesort(mid + 1, high);

      yield* merge(low, mid, high);

      // (Optional) mark range as sorted when fully merged.
      // If you only want final marking, remove this loop.
      for (let idx = low; idx <= high; idx++) {
        yield step([{ type: "markSorted", index: idx }], {
          line: "merge.mergeDone",
          low,
          high,
          cursorIndex: idx,
        });
      }
    }

    yield* mergesort(0, a.length - 1);
    yield step([{ type: "done" }], { line: "merge.done" });
  },
};