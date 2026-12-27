import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { usePathfindingRun } from "./use-pathfinding-run";

const setup = (algorithmKey = "bfs") => renderHook(() => usePathfindingRun({ algorithmKey }));

describe("usePathfindingRun", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("plays on first load and stops its timer on unmount", () => {
    const { result, unmount } = setup();
    act(() => result.current.playPause());
    act(() => vi.advanceTimersByTime(60));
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

  it.each(["bfs", "dfs", "dijkstra", "astar"])("%s reaches the goal, then resets", (key) => {
    const { result } = setup(key);
    act(() => result.current.playPause());
    act(() => vi.advanceTimersByTime(60 * 3000));
    expect(result.current.run.highlights.path.size).toBeGreaterThan(0);
    expect(result.current.isPlaying).toBe(false);

    act(() => result.current.reset());
    expect(result.current.run.highlights.path.size).toBe(0);
    expect(result.current.run.metrics.steps).toBe(0);
  });

  it("finishes without a path when the goal is walled off", () => {
    const { result } = setup();
    act(() => result.current.clearWalls());
    const { r, c } = result.current.run.grid.goal!;
    for (const pos of [
      { r: r - 1, c },
      { r: r + 1, c },
      { r, c: c - 1 },
      { r, c: c + 1 },
    ]) {
      act(() => result.current.toggleWall(pos));
    }
    act(() => result.current.playPause());
    act(() => vi.advanceTimersByTime(60 * 3000));
    expect(result.current.run.highlights.path.size).toBe(0);
    expect(result.current.isPlaying).toBe(false);
  });
});
