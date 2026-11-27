import { expect, test } from "@playwright/test";

test("abre el mapa y la fuente de Bogotá desde el directorio nacional", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Ciudades de Colombia" }).click();
  for (const city of ["Medellín", "Bogotá", "Cali", "Barranquilla", "Cartagena", "Bucaramanga"]) {
    await expect(page.getByRole("link", { name: new RegExp("^" + city) })).toBeVisible();
  }
  await page.getByRole("link", { name: /^Bogotá/ }).click();
  await expect(page.getByRole("heading", { name: "Mapa de Bogotá" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Mapa interactivo de Bogotá" }).getByRole("link", { name: "OpenStreetMap" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Datos abiertos de Bogotá" })).toHaveAttribute("href", "https://datosabiertos.bogota.gov.co/");
  const toggle = page.getByRole("checkbox", { name: "Estaciones troncales de TransMilenio (145)" });
  await expect(toggle).toBeChecked();
  await expect(page.locator(".city-transit-stop")).toHaveCount(145);
  await page.getByRole("button", { name: "Buscar estaciones cercanas" }).click();
  await page.getByRole("button", { name: "Usar centro del mapa" }).click();
  const nearby = page.getByRole("region", { name: "Estaciones más cercanas" });
  await expect(nearby.getByRole("listitem")).toHaveCount(3);
  await expect(nearby.getByRole("listitem").first()).toContainText(/\d+\s*(m|km)/);
  await toggle.uncheck();
  await expect(page.locator(".city-transit-stop")).toHaveCount(0);
  await expect(nearby).toHaveCount(0);
});
