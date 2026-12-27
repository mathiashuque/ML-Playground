import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useGraphRun } from "./use-graph-run";

const setup = (algorithmKey = "prim") => renderHook(() => useGraphRun({ algorithmKey }));

describe("useGraphRun", () => {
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

  it("builds a full tree, then resets", () => {
    const { result } = setup();
    act(() => result.current.playPause());
    act(() => vi.advanceTimersByTime(120 * 1000));
    expect(result.current.run.result?.mst?.edges).toHaveLength(4);
    expect(result.current.isPlaying).toBe(false);

    act(() => result.current.reset());
    expect(result.current.run.result?.mst?.edges).toHaveLength(0);
    expect(result.current.run.metrics.steps).toBe(0);
  });

  it("still plays after a node is clicked first", () => {
    const { result } = setup();
    act(() => result.current.onNodeClick("2"));
    expect(result.current.run.highlights.current).toBe("2");

    act(() => result.current.playPause());
    act(() => vi.advanceTimersByTime(120));
    expect(result.current.run.metrics.steps).toBe(1);
  });

  it.each(["prim", "kruskal", "topological-sort"])(
    "%s keeps its answer when a node is clicked after stepping back",
    (key) => {
      const finish = (interrupt: boolean) => {
        const { result } = setup(key);
        for (let i = 0; i < 14; i++) act(() => result.current.step());
        if (interrupt) {
          for (let i = 0; i < 10; i++) act(() => result.current.stepBack());
          act(() => result.current.onNodeClick("2"));
        }
        for (let i = 0; i < 100; i++) act(() => result.current.step());
        return result.current.run.result;
      };
      expect(finish(true)).toEqual(finish(false));
    },
  );
});
