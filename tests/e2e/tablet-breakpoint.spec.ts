import { test, expect } from "@playwright/test";

/**
 * The integration audit in minifase 2.8 checked desktop and mobile (375px)
 * but never an intermediate tablet width, where grid layouts sometimes break
 * in ways neither the single-column mobile layout nor the multi-column
 * desktop layout reveals. 768px is the classic tablet-portrait width and
 * sits squarely inside every Tailwind breakpoint gap this codebase uses
 * (`sm` at 640px, `lg` at 1024px), so it's the width most likely to catch a
 * layout that only half-adapted.
 *
 * Catalog (`sm:grid-cols-2`) and KNN/K-Means (`lg:grid-cols-[1fr_360px]`,
 * one table-heavy, one side-controls-heavy) were manually inspected full-page
 * at this width when this test was written; no layout bug was found, so this
 * test only guards against a future regression, not a fix.
 */

test.use({ viewport: { width: 768, height: 1024 } });

const PAGES = [
  { path: "/es/demos", label: "catalog" },
  { path: "/es/demos/knn", label: "knn (table layout)" },
  { path: "/es/demos/k-means", label: "k-means (side controls layout)" },
];

for (const { path, label } of PAGES) {
  test(`${label} has no horizontal overflow at 768px`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    const { scrollWidth, clientWidth } = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(scrollWidth, `${path} content should not overflow the 768px viewport horizontally`).toBeLessThanOrEqual(
      clientWidth,
    );
  });
}
