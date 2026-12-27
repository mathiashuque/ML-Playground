import { describe, expect, it } from "vitest";
import { loadVisualizerMessages, type VisualizerFamily } from "../visualizer-messages";

const FAMILIES: VisualizerFamily[] = ["sorting", "pathfinding", "graphs"];

type Pseudocode = { order: string[]; lines: Record<string, string> };
type FamilyMessages = Record<string, { algorithms: Record<string, { pseudocode: Pseudocode }> }>;

function keyPaths(node: unknown, prefix = ""): string[] {
  if (typeof node !== "object" || node === null || Array.isArray(node)) return [prefix];
  return Object.entries(node).flatMap(([key, value]) => keyPaths(value, `${prefix}.${key}`));
}

describe.each(FAMILIES)("%s messages", (family) => {
  it("have the same keys in Spanish and English", async () => {
    const [es, en] = await Promise.all([
      loadVisualizerMessages("es", family),
      loadVisualizerMessages("en", family),
    ]);
    expect(keyPaths(es).sort()).toEqual(keyPaths(en).sort());
  });

  it.each(["es", "en"] as const)("define every pseudocode line they list (%s)", async (locale) => {
    const messages = (await loadVisualizerMessages(locale, family)) as unknown as FamilyMessages;
    for (const [key, { pseudocode }] of Object.entries(messages[family].algorithms)) {
      expect(Object.keys(pseudocode.lines).sort(), key).toEqual([...pseudocode.order].sort());
    }
  });
});
