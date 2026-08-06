import { afterEach, beforeEach, vi } from "vitest";
import { cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

/**
 * Node 26 ships an experimental global `localStorage` that requires
 * `--localstorage-file` to actually work; without it, `window.localStorage`
 * resolves to that broken global instead of jsdom's real implementation
 * (jsdom sees `localStorage` already defined on `globalThis` and defers to
 * it). Every property access throws "localStorage is not available" until
 * this is overridden with an in-memory stand-in — real browsers always have
 * a working localStorage, so this is purely a test-environment gap.
 */
function installLocalStorageStub() {
  const store = new Map<string, string>();
  const stub: Storage = {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      store.set(key, String(value));
    },
    removeItem: (key) => {
      store.delete(key);
    },
    clear: () => store.clear(),
    key: (index) => Array.from(store.keys())[index] ?? null,
    get length() {
      return store.size;
    },
  };
  vi.stubGlobal("localStorage", stub);
}

// Reinstalled before every test, not just once per file: a test can call
// `vi.unstubAllGlobals()` in its own cleanup (several already do, for
// unrelated stubs) and would otherwise strip this one along with it.
beforeEach(() => {
  installLocalStorageStub();
});

afterEach(() => {
  cleanup();
});
