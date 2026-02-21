import { bubbleSort } from "./bubble";
import { quickSort } from "./quick";
import type { SortAlgorithm } from "../types";
import { mergeSort } from "./merge";
import { insertionSort } from "./insertion";
import { selectionSort } from "./selection";
import { heapSort } from "./heap";

const registry: Record<string, SortAlgorithm> = {
  bubble: bubbleSort,
  quick: quickSort,
  merge: mergeSort,
  insertion: insertionSort,
  selection: selectionSort,
  heap: heapSort,
};

export function getSortingAlgorithm(key: string): SortAlgorithm {
  const algo = registry[key];
  if (!algo) throw new Error(`Unknown sorting algorithm: ${key}`);
  return algo;
}
