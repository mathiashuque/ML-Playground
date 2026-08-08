import { test, expect } from "@playwright/test";

/**
 * Screenshot regression suite. The bug that motivated this file (see
 * docs/plan-de-mejoras.md, sección 1) was a K-Means inertia chart that drew
 * nothing after the first assignment half-step: a `<polyline>` with a single
 * point is syntactically valid SVG and passes any DOM-shape assertion, so no
 * unit or interaction test caught it — only a manual screenshot did.
 *
 * Determinism:
 * - Every demo route below relies on its documented default seed
 *   (`DEFAULT_SEED` in `src/lib/params/*.ts`), so the rendered dataset is the
 *   same on every run without passing query params explicitly.
 * - `reducedMotion: "reduce"` is forced per test (on top of Playwright's
 *   default `animations: "disabled"` for `toHaveScreenshot`) so CSS
 *   transitions/animations can't introduce a mid-transition frame.
 * - The K-Means run is advanced with the manual "Avanzar medio paso"
 *   control, never the auto-play timer, so the captured frame doesn't depend
 *   on wall-clock timing.
 * - Viewport is fixed to the project's default desktop size (1280x900) for
 *   every capture in this file, independent of whichever `devices[...]`
 *   preset a project may otherwise apply.
 *
 * Regenerating baselines: when a design change is intentional, run
 * `npx playwright test tests/e2e/visual-regression.spec.ts --update-snapshots`
 * locally for Chromium and Firefox (via the `--project` flag) and commit the updated PNGs under
 * `tests/e2e/visual-regression.spec.ts-snapshots/`.
 *
 * Pixel threshold: `maxDiffPixelRatio: 0.02` (2% of the viewport) absorbs
 * font hinting/anti-aliasing differences across OS and browser engines
 * without hiding a real layout or rendering regression.
 */

const SCREENSHOT_OPTIONS = { maxDiffPixelRatio: 0.02 } as const;
const VIEWPORT = { width: 1280, height: 900 };

test.use({ viewport: VIEWPORT, contextOptions: { reducedMotion: "reduce" } });
test.skip(({ browserName }) => browserName === "webkit", "Visual baselines are maintained for Chromium and Firefox.");

const DEMOS: { path: string; slug: string; name: string }[] = [
  { path: "/es/demos/regresion-lineal", slug: "regresion-lineal", name: "regresion-lineal" },
  { path: "/es/demos/knn", slug: "knn", name: "knn" },
  { path: "/es/demos/arbol-decision", slug: "arbol-decision", name: "arbol-decision" },
  { path: "/es/demos/k-means", slug: "k-means", name: "k-means" },
  { path: "/es/demos/tfidf-similitud", slug: "tfidf-similitud", name: "tfidf-similitud" },
  { path: "/es/fundamentos", slug: "fundamentos", name: "fundamentos" },
];

for (const demo of DEMOS) {
  test(`${demo.slug} demo default state matches baseline`, async ({ page }) => {
    await page.goto(demo.path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page).toHaveScreenshot(`${demo.name}-default.png`, SCREENSHOT_OPTIONS);
  });
}

test("k-means mid-run inertia chart renders more than the first point", async ({ page }) => {
  await page.goto("/es/demos/k-means");

  const stepHalfButton = page.getByRole("button", { name: "Avanzar medio paso" });
  await expect(stepHalfButton).toBeVisible();

  // Two full iterations (four half-steps) past the first assignment: enough
  // for the inertia polyline to have several points, which is exactly the
  // state the original bug (a one-point, invisible polyline) hid in.
  for (let i = 0; i < 5; i++) {
    await stepHalfButton.click();
  }

  await expect(page.getByText("Iteración", { exact: true }).locator("..").locator("dd")).toBeVisible();
  await expect(page).toHaveScreenshot("k-means-mid-run.png", SCREENSHOT_OPTIONS);
});
