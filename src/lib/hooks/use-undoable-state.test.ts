import { describe, expect, it } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useUndoableState } from "./use-undoable-state";

describe("useUndoableState", () => {
  it("live updates change state without recording a history entry", () => {
    const { result } = renderHook(() => useUndoableState("a"));

    act(() => result.current.setLive("ab"));
    act(() => result.current.setLive("abc"));

    expect(result.current.state).toBe("abc");
    expect(result.current.canUndo).toBe(false);
  });

  it("commit records one step per confirmed edit, regardless of how many live updates preceded it", () => {
    const { result } = renderHook(() => useUndoableState("a"));

    act(() => result.current.setLive("ab"));
    act(() => result.current.setLive("abc"));
    act(() => result.current.commit());

    expect(result.current.canUndo).toBe(true);
    act(() => result.current.undo());
    expect(result.current.state).toBe("a");
    expect(result.current.canUndo).toBe(false);
  });

  it("commit is a no-op when the live value already matches the last committed value", () => {
    const { result } = renderHook(() => useUndoableState("a"));

    act(() => result.current.commit());

    expect(result.current.canUndo).toBe(false);
  });

  it("setCommitted applies and records an atomic step in one call", () => {
    const { result } = renderHook(() => useUndoableState(["x"]));

    act(() => result.current.setCommitted(["x", "y"]));

    expect(result.current.state).toEqual(["x", "y"]);
    act(() => result.current.undo());
    expect(result.current.state).toEqual(["x"]);
  });

  it("setCommitted flushes a pending live edit as its own step before the atomic one", () => {
    const { result } = renderHook(() => useUndoableState(["x"]));

    act(() => result.current.setLive(["x-edited"])); // pending, not yet committed
    act(() => result.current.setCommitted(["x-edited", "y"])); // atomic add

    act(() => result.current.undo());
    expect(result.current.state).toEqual(["x-edited"]); // undoes the add first
    act(() => result.current.undo());
    expect(result.current.state).toEqual(["x"]); // then the flushed live edit
  });

  it("undo on an empty history is a no-op and returns undefined", () => {
    const { result } = renderHook(() => useUndoableState("a"));

    let returned: string | undefined;
    act(() => {
      returned = result.current.undo();
    });

    expect(returned).toBeUndefined();
    expect(result.current.state).toBe("a");
  });

  it("respects the history limit", () => {
    const { result } = renderHook(() => useUndoableState(0, 3));

    for (let i = 1; i <= 5; i++) {
      act(() => result.current.setCommitted(i));
    }
    expect(result.current.state).toBe(5);

    // Only the last 3 history entries (2, 3, 4) survive — the 4th undo is a
    // no-op instead of reaching back to the original 0.
    for (let i = 0; i < 4; i++) act(() => result.current.undo());
    expect(result.current.state).toBe(2);
    expect(result.current.canUndo).toBe(false);
  });

  it("reset replaces the value and clears history", () => {
    const { result } = renderHook(() => useUndoableState("a"));

    act(() => result.current.setCommitted("b"));
    act(() => result.current.reset("fresh"));

    expect(result.current.state).toBe("fresh");
    expect(result.current.canUndo).toBe(false);
  });
});
