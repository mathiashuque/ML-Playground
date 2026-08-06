import { test, expect } from "@playwright/test";

test("k-means simulation can be started and paused", async ({ page }) => {
  await page.goto("/demos/k-means");

  const startButton = page.getByRole("button", { name: "Iniciar", exact: true });
  await expect(startButton).toBeVisible();
  await startButton.click();

  const pauseButton = page.getByRole("button", { name: "Pausar", exact: true });
  await expect(pauseButton).toBeVisible();

  await pauseButton.click();
  await expect(page.getByRole("button", { name: "Iniciar", exact: true })).toBeVisible();

  // Iteration count must stop advancing once paused.
  const iterationText = page.getByText(/^\d+ \/ \d+$/);
  const countAfterPause = await iterationText.textContent();
  await page.waitForTimeout(700);
  await expect(iterationText).toHaveText(countAfterPause!);
});
