import { expect, test } from "@playwright/test";

test("comparte las zonas y el año aunque se usen los valores iniciales", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/comparador");
  const labels = ["Primera zona", "Segunda zona", "Año"];
  const selection = await Promise.all(labels.map((label) => page.getByLabel(label, { exact: true }).inputValue()));
  await page.getByRole("button", { name: "Copiar enlace de la comparación" }).click();
  await expect(page.getByText("Enlace copiado.", { exact: true })).toBeVisible();
  const link = await page.evaluate(() => navigator.clipboard.readText());
  const params = new URL(link).searchParams;
  expect(["zona1", "zona2", "anio"].map((key) => params.get(key))).toEqual(selection);
  await page.goto(link);
  for (const [index, label] of labels.entries()) {
    await expect(page.getByLabel(label, { exact: true })).toHaveValue(selection[index]);
  }
});

test("compara dos zonas verificadas de forma pública y cambia el año", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Comparar población" }).click();
  await expect(page.getByRole("heading", { name: "Comparar población" })).toBeVisible();
  await page.getByLabel("Primera zona").selectOption("01");
  await page.getByLabel("Segunda zona").selectOption("02");
  await page.getByLabel("Año", { exact: true }).selectOption("2018");
  const projection = page.getByRole("table", { name: "Habitantes proyectados en 2018" });
  await expect(projection.getByRole("row", { name: /Popular/ })).toContainText("136.986");
  await expect(page.getByRole("status")).toContainText("23.922 habitantes proyectados más que Santa Cruz");
  await page.getByLabel("Año", { exact: true }).selectOption("2030");
  await expect(page.getByRole("status")).toContainText("31.137 habitantes proyectados más que Santa Cruz");
  await expect(page.getByRole("link", { name: "Fuente oficial de las proyecciones" })).toBeVisible();
  await page.getByText("Ver serie anual completa", { exact: true }).click();
  const history = page.getByRole("table", { name: "Serie anual de habitantes proyectados" });
  await expect(history.getByRole("row")).toHaveCount(14);
  await expect(history.getByRole("row", { name: /2018/ })).toContainText("113.064");
  await expect(history.getByRole("row", { name: /2030/ })).toContainText("164.029");
  await page.getByRole("link", { name: "Popular", exact: true }).click();
  const territory = page.getByRole("region", { name: "Ficha territorial" });
  await expect(territory.getByRole("heading", { name: "Popular" })).toBeVisible();
  const year = territory.getByLabel("Año de proyección");
  await expect(year).toHaveValue("2030");
  await year.selectOption("2018");
  await expect(page).toHaveURL(/zona=comuna%3A01&anio=2018/);
  await page.reload();
  await expect(year).toHaveValue("2018");
  await territory.getByRole("link", { name: "Comparar población" }).click();
  await expect(page.getByLabel("Primera zona")).toHaveValue("01");
  await expect(page.getByLabel("Año", { exact: true })).toHaveValue("2018");
});

test("restaura una comparación compartida y guarda los cambios en su URL", async ({ page }) => {
  await page.goto("/comparador?zona1=50&zona2=02&anio=2018");
  await expect(page.getByLabel("Primera zona")).toHaveValue("50");
  await expect(page.getByLabel("Segunda zona")).toHaveValue("02");
  await expect(page.getByLabel("Año", { exact: true })).toHaveValue("2018");
  const mapped = page.getByRole("table", { name: "Transporte, bibliotecas y parques" });
  await expect(mapped.getByRole("row")).toHaveCount(4);
  const parks = mapped.getByRole("row", { name: /Parques con nombre/ }).getByRole("cell");
  await expect(parks).toHaveCount(2);
  const parkCounts = await parks.allTextContents();
  expect(parkCounts.every((value) => /^\d[\d.]*$/.test(value))).toBe(true);
  await page.getByLabel("Año", { exact: true }).selectOption("2030");
  await expect(page).toHaveURL(/zona1=50&zona2=02&anio=2030/);
  await expect(parks).toHaveText(parkCounts);
  await page.reload();
  await expect(page.getByRole("table", { name: "Habitantes proyectados en 2030" })).toBeVisible();
});
