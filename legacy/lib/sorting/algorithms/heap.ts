import type { SortAlgorithm, SortStep } from "../types";

export const heapSort: SortAlgorithm = {
  key: "heap",
  *generate(input) {
    const a = input.slice();

    function step(actions: SortStep["actions"], meta?: SortStep["meta"]): SortStep {
      return { actions, meta };
    }

    const n = a.length;

    // Helpers
    const left = (i: number) => 2 * i + 1;
    const right = (i: number) => 2 * i + 2;

    function* siftDown(
      start: number,
      heapSize: number,
    ): Generator<SortStep, void, void> {
      let root = start;

      while (true) {
        const l = left(root);
        const r = right(root);

        // show current root being heapified
        yield step([], {
          line: "heap.siftStart",
          phase: "buildOrFix",
          root,
          left: l,
          right: r,
          heapSize,
          low: 0,
          high: heapSize - 1,
          i: root,
          cursorIndex: root,
        });

        let largest = root;

        if (l < heapSize) {
          yield step([{ type: "compare", i: largest, j: l }], {
            line: "heap.compareLeft",
            root,
            left: l,
            right: r,
            largest,
            heapSize,
            low: 0,
            high: heapSize - 1,
            i: largest,
            j: l,
            cursorIndex: l,
          });

          if (a[l] > a[largest]) largest = l;
        }

        if (r < heapSize) {
          yield step([{ type: "compare", i: largest, j: r }], {
            line: "heap.compareRight",
            root,
            left: l,
            right: r,
            largest,
            heapSize,
            low: 0,
            high: heapSize - 1,
            i: largest,
            j: r,
            cursorIndex: r,
          });

          if (a[r] > a[largest]) largest = r;
        }

        if (largest === root) {
          yield step([], {
            line: "heap.siftDone",
            root,
            heapSize,
            low: 0,
            high: heapSize - 1,
            cursorIndex: root,
          });
          return;
        }

        // swap root with largest child
        [a[root], a[largest]] = [a[largest], a[root]];
        yield step([{ type: "swap", i: root, j: largest }], {
          line: "heap.swapDown",
          root,
          largest,
          heapSize,
          low: 0,
          high: heapSize - 1,
          i: root,
          j: largest,
          cursorIndex: largest,
        });

        root = largest;
      }
    }

    // --- Phase 1: Build max heap ---
    yield step([], { line: "heap.buildStart", heapSize: n, low: 0, high: n - 1 });

    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
      yield step([], {
        line: "heap.heapifyNode",
        phase: "build",
        i,
        heapSize: n,
        low: 0,
        high: n - 1,
        cursorIndex: i,
      });
      yield* siftDown(i, n);
    }

    yield step([], { line: "heap.buildDone", heapSize: n, low: 0, high: n - 1 });

    // --- Phase 2: Extract max repeatedly ---
    for (let end = n - 1; end > 0; end--) {
      // swap max (root) with end
      [a[0], a[end]] = [a[end], a[0]];
      yield step([{ type: "swap", i: 0, j: end }], {
        line: "heap.swapRoot",
        phase: "extract",
        end,
        heapSize: end, // heap is now [0..end-1]
        low: 0,
        high: end - 1,
        i: 0,
        j: end,
        cursorIndex: 0,
      });

      // mark end as sorted
      yield step([{ type: "markSorted", index: end }], {
        line: "heap.markSorted",
        phase: "extract",
        end,
        heapSize: end,
        low: 0,
        high: end - 1,
        cursorIndex: end,
      });

      // fix heap
      yield step([], {
        line: "heap.fixHeap",
        phase: "extract",
        heapSize: end,
        low: 0,
        high: end - 1,
        cursorIndex: 0,
      });
      yield* siftDown(0, end);
    }

    if (n > 0) {
      yield step([{ type: "markSorted", index: 0 }], {
        line: "heap.markSorted",
        phase: "extract",
        end: 0,
        heapSize: 0,
        low: 0,
        high: -1,
        cursorIndex: 0,
      });
    }

    yield step([{ type: "done" }], { line: "heap.done" });
  },
};