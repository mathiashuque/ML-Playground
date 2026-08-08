import { test, expect } from "@playwright/test";

test("k-means simulation can be started and paused", async ({ page }) => {
  await page.goto("/es/demos/k-means");

  const startButton = page.getByRole("button", { name: "Iniciar", exact: true });
  await expect(startButton).toBeVisible();
  await startButton.click();

  const pauseButton = page.getByRole("button", { name: "Pausar", exact: true });
  await expect(pauseButton).toBeVisible();

  await pauseButton.click();
  await expect(page.getByRole("button", { name: "Iniciar", exact: true })).toBeVisible();

  // Iteration count must stop advancing once paused.
  const iterationText = page.getByText("Iteración", { exact: true }).locator("..").locator("dd");
  const countAfterPause = await iterationText.textContent();
  await page.waitForTimeout(700);
  await expect(iterationText).toHaveText(countAfterPause!);
});

test("spacebar starts and pauses the k-means simulation", async ({ page }) => {
  await page.goto("/es/demos/k-means");

  // No control is focused (document.body, the Playwright default after
  // navigation) — this exercises the global shortcut, not native button
  // activation via Space.
  await page.keyboard.press("Space");
  await expect(page.getByRole("button", { name: "Pausar", exact: true })).toBeVisible();

  await page.keyboard.press("Space");
  await expect(page.getByRole("button", { name: "Iniciar", exact: true })).toBeVisible();
});

test("spacebar does not toggle the simulation while a number field has focus", async ({ page }) => {
  await page.goto("/es/demos/k-means");

  await page.getByLabel("Seed").focus();
  await page.keyboard.press("Space");

  await expect(page.getByRole("button", { name: "Iniciar", exact: true })).toBeVisible();
});
