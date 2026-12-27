import { describe, expect, it } from "vitest";
import { locales } from "@/i18n/config";
import sitemap from "./sitemap";

describe("sitemap", () => {
  it.each(locales)("lists every page once in %s", (locale) => {
    const paths = sitemap()
      .map((entry) => new URL(entry.url).pathname)
      .filter((path) => path.split("/")[1] === locale);
    expect(new Set(paths).size).toBe(paths.length);
    expect(paths).toHaveLength(23);
    expect(paths).toContain(`/${locale}/demos/topological-sort`);
  });
});
