import { test, expect } from "@playwright/test";

const SLUGS = [
  "bubble-sort",
  "selection-sort",
  "insertion-sort",
  "merge-sort",
  "quick-sort",
  "heap-sort",
  "bfs",
  "dfs",
  "dijkstra",
  "astar",
  "prim",
  "kruskal",
  "topological-sort",
];

const WAITING = { es: /^Esperando para (iniciar|empezar)…$/, en: "Waiting to start…" };

for (const lang of ["es", "en"] as const) {
  for (const slug of SLUGS) {
    test(`${lang}/${slug} plays as the first action, without console errors`, async ({ page }) => {
      const errors: string[] = [];
      page.on("console", (msg) => {
        if (msg.type() === "error") errors.push(msg.text());
      });
      page.on("pageerror", (err) => errors.push(err.message));

      await page.goto(`/${lang}/demos/${slug}`);
      const waiting = page.getByText(WAITING[lang]);
      await expect(waiting).toBeVisible();

      await page.getByRole("button", { name: "Play / Pause" }).click();
      await expect(waiting).toHaveCount(0);

      expect(errors).toEqual([]);
    });
  }
}
