import { expect, test } from "@playwright/test";

test("la ficha de la Comuna 9 muestra el ruido al seleccionar un barrio", async ({ page }) => {
  await page.goto("/mapa?zona=comuna%3A09");
  const noise = page.getByRole("region", { name: "Ruido ambiental por barrio" });
  const neighborhood = noise.getByLabel("Barrio de la Comuna 9");
  await expect(neighborhood).toHaveValue("Buenos Aires");
  await expect(neighborhood.locator("option")).toHaveCount(17);
  await expect(noise.getByText("69,19 dB(A)")).toBeVisible();
  await expect(noise.getByText("64,96 dB(A)")).toBeVisible();
  await neighborhood.selectOption("Ocho de Marzo");
  await expect(noise.getByText("54,07 dB(A)")).toBeVisible();
});

test("encuentra el ruido diurno y nocturno de un barrio con su fuente", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Ruido ambiental", exact: true }).click();
  const search = page.getByRole("searchbox", { name: "Buscar barrio" });
  await search.fill("andalucia");
  const row = page.getByRole("row", { name: /Andalucía/ });
  await expect(row.getByRole("cell")).toHaveText(["60,53", "57,31"]);
  await expect(row.getByRole("link")).toHaveAttribute("href", /#page=30$/);
  await search.fill("Altavista");
  await expect(page.getByRole("row", { name: /Altavista.*PDF pág\./ })).toHaveCount(2);
  await search.fill("Parque Norte");
  await expect(page.getByRole("row", { name: /Parque Norte/ }).getByRole("cell")).toHaveText(["Sin dato", "Sin dato"]);
  await search.fill("zzz");
  await expect(page.getByRole("status")).toHaveText("No hay coincidencias en el estudio.");
});
