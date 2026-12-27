import { describe, expect, it } from "vitest";
import { unstable_getResponseFromNextConfig as getResponse } from "next/experimental/testing/server";
import nextConfig from "../../next.config";

const NEW = "https://algorithms-playground.mathiashuque.dev";
const ML = "https://ml-playground.mathiashuque.dev";
const VISUALIZER = "https://algoviz.mathiashuque.dev";

describe("legacy redirects", () => {
  it.each([
    [`${ML}/es/demos/knn?k=5&seed=2`, "/es/demos/knn?k=5&seed=2"],
    [`${ML}/`, "/"],
    [`${VISUALIZER}/`, "/"],
    [`${VISUALIZER}/es`, "/es"],
    [`${VISUALIZER}/en/algorithms`, "/en/demos"],
    [`${VISUALIZER}/en/algorithms/sorting/bubble`, "/en/demos/bubble-sort"],
    [`${VISUALIZER}/es/algorithms/pathfinding/astar`, "/es/demos/astar"],
    [`${VISUALIZER}/en/algorithms/graph/topological-sort`, "/en/demos/topological-sort"],
    [`${VISUALIZER}/es/glossary`, "/es/glosario"],
    // The old site also answered without a language; the proxy picks one after the redirect.
    [`${VISUALIZER}/algorithms`, "/demos"],
    [`${VISUALIZER}/algorithms/sorting/bubble`, "/demos/bubble-sort"],
    [`${VISUALIZER}/algorithms/pathfinding/astar`, "/demos/astar"],
    [`${VISUALIZER}/algorithms/graph/prim`, "/demos/prim"],
    [`${VISUALIZER}/glossary`, "/glosario"],
  ])("sends %s to %s", async (url, path) => {
    const response = await getResponse({ url, nextConfig });
    expect(response.status).toBe(308);
    expect(response.headers.get("location")).toBe(`${NEW}${path}`);
  });

  it("leaves the new domain alone", async () => {
    const response = await getResponse({ url: `${NEW}/es/demos/knn`, nextConfig });
    expect(response.status).toBe(200);
    expect(response.headers.get("location")).toBeNull();
  });
});

describe("security headers", () => {
  it("are sent with every page", async () => {
    const response = await getResponse({ url: `${NEW}/es`, nextConfig });
    expect(response.headers.get("content-security-policy")).toContain("frame-ancestors 'none'");
    expect(response.headers.get("x-content-type-options")).toBe("nosniff");
    expect(nextConfig.poweredByHeader).toBe(false);
  });
});
