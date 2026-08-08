import { test, expect, devices } from "@playwright/test";

test.use({ ...devices["Pixel 7"] });

test("mobile menu opens and navigates to the catalog", async ({ page }) => {
  await page.goto("/es");

  const menuButton = page.getByRole("button", { name: "Abrir menú" });
  await expect(menuButton).toBeVisible();
  await menuButton.click();

  const nav = page.getByRole("navigation", { name: "Navegación principal" });
  await expect(nav).toBeVisible();

  await nav.getByRole("link", { name: "Catálogo" }).click();
  await expect(page).toHaveURL(/\/es\/demos$/);
  await expect(page.getByRole("heading", { name: "Catálogo de demos", level: 1 })).toBeVisible();
});

test("Escape closes the mobile menu and returns focus to the toggle button", async ({ page }) => {
  await page.goto("/es");

  // The button's accessible name flips between "Abrir menú"/"Cerrar menú"
  // with state, so it's located by its stable aria-controls relationship
  // instead of by name.
  const menuButton = page.locator('button[aria-controls="primary-navigation"]');
  await menuButton.click();

  const nav = page.getByRole("navigation", { name: "Navegación principal" });
  await expect(nav).toBeVisible();
  await expect(menuButton).toHaveAttribute("aria-expanded", "true");

  await page.keyboard.press("Escape");

  await expect(nav).toBeHidden();
  await expect(menuButton).toHaveAttribute("aria-expanded", "false");
  await expect(menuButton).toBeFocused();
});
