import { test, expect } from "@playwright/test";

test("changing a control updates the URL, and reopening it restores state", async ({ page }) => {
  await page.goto("/demos/regresion-lineal");

  const pointCountSlider = page.getByRole("slider", { name: "Cantidad de puntos" });
  await pointCountSlider.focus();
  for (let i = 0; i < 5; i++) {
    await pointCountSlider.press("ArrowRight");
  }
  const valueAfterChange = await pointCountSlider.inputValue();

  await expect(page).toHaveURL(new RegExp(`pointCount=${valueAfterChange}`));
  const sharedUrl = page.url();

  await page.goto("about:blank");
  await page.goto(sharedUrl);

  const restoredSlider = page.getByRole("slider", { name: "Cantidad de puntos" });
  await expect(restoredSlider).toHaveValue(valueAfterChange);
});
