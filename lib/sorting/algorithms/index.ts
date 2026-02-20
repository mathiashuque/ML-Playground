import { bubbleSort } from "./bubble";
import { quickSort } from "./quick";
import type { SortAlgorithm } from "../types";

const registry: Record<string, SortAlgorithm> = {
  bubble: bubbleSort,
  quick: quickSort,
};

export function getSortingAlgorithm(key: string): SortAlgorithm {
  const algo = registry[key];
  if (!algo) throw new Error(`Unknown sorting algorithm: ${key}`);
  return algo;
}