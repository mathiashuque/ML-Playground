import { describe, expect, it } from "vitest";
import { getSortingAlgorithm } from "@/lib/sorting/algorithms";
import { applyStep, makeArray, makeRunFromArray } from "@/lib/sorting/run";

const KEYS = ["bubble", "selection", "insertion", "merge", "quick", "heap"];

const INPUTS: [string, number[]][] = [
  ["empty", []],
  ["one item", [7]],
  ["unsorted", [3, 1, 2]],
  ["duplicates", [5, 5, 1, 5]],
  ["already sorted", [1, 2, 3, 4]],
  ["seeded", makeArray(15, 1337)],
];

function finalState(key: string, input: number[]) {
  let state = makeRunFromArray(input.slice());
  for (const step of getSortingAlgorithm(key).generate(input)) {
    state = applyStep(state, step);
  }
  return state;
}

describe.each(KEYS)("%s sort", (key) => {
  it.each(INPUTS)("sorts %s input without mutating it", (_name, input) => {
    const before = input.slice();
    expect(finalState(key, input).array).toEqual(before.slice().sort((a, b) => a - b));
    expect(input).toEqual(before);
  });

  it("emits the recorded steps", () => {
    const steps = [...getSortingAlgorithm(key).generate(makeArray(15, 1337))];
    expect(steps.map((step) => JSON.stringify(step))).toMatchSnapshot();
  });
});
