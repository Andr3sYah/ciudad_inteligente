import { expect, it } from "vitest";
import { reconcileTerritories } from "../../src/services/sources/geomedellin";

function collection(...properties: Record<string, unknown>[]) {
  return {
    type: "FeatureCollection",
    features: properties.map((item) => ({
      type: "Feature",
      properties: { fecha_actualizacion: 1418774400000, ...item },
      geometry: {
        type: "Polygon",
        coordinates: [[[-76, 6], [-75, 6], [-75, 7], [-76, 6]]],
      },
    })),
  };
}

const parents = collection({ codigo: "01", nombre: "Popular", subtipo_comunacorregimiento: 1 });
const child = {
  codigo: "0101", nombre: "Barrio", subtipo_barriovereda: 1, limitecomunacorregimientoid: "01",
};

it("conserva ceros iniciales y vincula el código territorial con su padre", () => {
  const output = reconcileTerritories(parents, collection(child, { ...child, codigo: "Inst_1" }));
  expect(output.territories).toMatchObject([
    { kind: "comuna", code: "01", parent_code: null },
    { kind: "barrio", code: "0101", parent_code: "01", parent_kind: "comuna" },
  ]);
  expect(output.exclusions).toEqual([{ layer: 9, code: "Inst_1" }]);
});

it("rechaza el lote si falta el padre indicado por la fuente", () => {
  expect(() => reconcileTerritories(parents, collection({ ...child, limitecomunacorregimientoid: "99" })))
    .toThrow(/Padre territorial/);
});

it("rechaza registros repetidos", () => {
  expect(() => reconcileTerritories(parents, collection(child, child))).toThrow(/duplicado/);
});
