import { expect, test } from "@playwright/test";

test("carga la aplicación en español colombiano", async ({ page }) => {
  const response = await page.goto("/");
  expect(response?.ok()).toBe(true);
  await expect(page.locator("html")).toHaveAttribute("lang", "es-CO");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Evaluador inteligente de barrios de Medellín",
  );
});
