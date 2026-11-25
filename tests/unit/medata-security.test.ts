import { expect, it } from "vitest";
import { parseAnnualSecurity } from "../../src/services/sources/medata-security";

const header = "Fecha_hecho,Conducta,Cantidad_casos\n";

it("conserva el cero observado y las conductas entre comillas", () => {
  expect(parseAnnualSecurity(header + '2022,"Categoría, prueba",0\n')).toEqual([
    { year: 2022, category: "Categoría, prueba", count: 0 },
  ]);
});

it("rechaza filas duplicadas y evita sumarlas silenciosamente", () => {
  expect(() => parseAnnualSecurity(header + "2022,Homicidios,5\n2022,Homicidios,6\n")).toThrow("duplicados");
});

it("rechaza conteos negativos", () => {
  expect(() => parseAnnualSecurity(header + "2022,Homicidios,-4\n")).toThrow();
});
