import { describe, expect, it } from "vitest";
import { demos } from "@/data/demos";
import { RegressionDemoPage } from "./regression/regression-demo-page";
import { TfidfDemoPage } from "./tfidf/tfidf-demo-page";
import { demoPageRegistry } from "./registry";

describe("demoPageRegistry", () => {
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
});
