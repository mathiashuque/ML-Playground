import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useSortingRun } from "./use-sorting-run";

const setup = () => renderHook(() => useSortingRun({ algorithmKey: "bubble" }));

describe("useSortingRun", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("plays on first load and stops its timer on unmount", () => {
    const { result, unmount } = setup();
    act(() => result.current.playPause());
    act(() => vi.advanceTimersByTime(120));
    expect(result.current.run.metrics.steps).toBe(1);

    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("steps forward and back on first load", () => {
    const { result } = setup();
    act(() => result.current.step());
    expect(result.current.run.metrics.steps).toBe(1);
    act(() => result.current.step());
    act(() => result.current.stepBack());
    expect(result.current.run.metrics.steps).toBe(1);
  });

  it("runs to a sorted array, then resets to the starting one", () => {
    const { result } = setup();
    const start = result.current.run.array.slice();
    act(() => result.current.playPause());
    act(() => vi.advanceTimersByTime(120 * 1000));
    expect(result.current.run.array).toEqual(start.slice().sort((a, b) => a - b));
    expect(result.current.isPlaying).toBe(false);

    act(() => result.current.reset());
    expect(result.current.run.array).toEqual(start);
    expect(result.current.run.metrics.steps).toBe(0);
  });
});
