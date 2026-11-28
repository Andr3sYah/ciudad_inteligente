import { expect, test } from "@playwright/test";

test("estima y limpia un presupuesto mensual", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Costo de vida", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Costo de vida en Colombia" })).toBeVisible();
  const ipc = page.getByRole("table", { name: "Variación anual del IPC · octubre de 2026" });
  await expect(ipc.getByRole("row", { name: /Medellín/ })).toContainText("7,11 %");
  await expect(ipc.getByRole("row", { name: /Bogotá/ })).toContainText("5,89 %");
  await page.getByRole("spinbutton", { name: "Arriendo o cuota de vivienda" }).fill("900000");
  await page.getByRole("spinbutton", { name: "Transporte" }).fill("100000");
  await expect(page.getByRole("status")).toContainText("$ 1.000.000 COP");
  await page.getByRole("button", { name: "Limpiar gastos" }).click();
  await expect(page.getByRole("status")).toContainText("$ 0 COP");
});
