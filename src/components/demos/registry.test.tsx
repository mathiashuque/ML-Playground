import { describe, expect, it } from "vitest";
import { getDemos } from "@/data/demos";
import { RegressionDemoPage } from "./regression/regression-demo-page";
import { TfidfDemoPage } from "./tfidf/tfidf-demo-page";
import { demoPageRegistry } from "./registry";

const demos = getDemos("es");

describe("demoPageRegistry", () => {
  it("keeps fundamentos outside the demo catalog and registry", () => {
    expect(demos.some((demo) => demo.slug === "fundamentos")).toBe(false);
    expect(demoPageRegistry.fundamentos).toBeUndefined();
  });

  it("registers the real regression page", () => {
    expect(demoPageRegistry["regresion-lineal"]).toBe(RegressionDemoPage);
  });

  it("registers the real TF-IDF page", () => {
    expect(demoPageRegistry["tfidf-similitud"]).toBe(TfidfDemoPage);
  });

  it("matches catalog availability without exposing planned demos", () => {
    for (const demo of demos) {
      if (demo.status === "disponible") {
        expect(demoPageRegistry[demo.slug]).toBeDefined();
      } else {
        expect(demoPageRegistry[demo.slug]).toBeUndefined();
      }
    }
  });

  it("has no registry entry for a slug missing from the catalog", () => {
    const availableSlugs = new Set(
      demos.filter((demo) => demo.status === "disponible").map((demo) => demo.slug),
    );
    for (const slug of Object.keys(demoPageRegistry)) {
      expect(availableSlugs.has(slug)).toBe(true);
    }
  });
});
