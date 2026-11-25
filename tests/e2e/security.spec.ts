import { expect, test } from "@playwright/test";

test("consulta los casos municipales y compara años del consolidado", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Cifras de seguridad" }).click();
  await expect(page.getByRole("heading", { name: "Seguridad en Medellín" })).toBeVisible();
  await page.getByLabel("Conducta registrada").selectOption("Homicidio");
  await page.getByLabel("Año", { exact: true }).selectOption("2023");
  await expect(page.getByRole("status")).toContainText("343 casos registrados en 2023");
  await expect(page.getByRole("status")).toContainText("48 casos menos que en 2022");
  await page.getByLabel("Año", { exact: true }).selectOption("2022");
  await expect(page.getByRole("status")).toContainText("391 casos registrados en 2022");
  await expect(page.getByRole("link", { name: "Consolidado oficial de MEData" })).toBeVisible();
});
