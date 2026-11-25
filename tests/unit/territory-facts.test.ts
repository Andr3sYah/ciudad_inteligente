import { expect, it } from "vitest";
import { buildTerritoryFacts, type TerritoryFeature } from "../../src/services/territory-facts";
import type { TransportSnapshot } from "../../src/config/transport";

const zone: TerritoryFeature = {
  type: "Feature",
  geometry: { type: "Polygon", coordinates: [[[0, 0], [2, 0], [2, 2], [0, 2], [0, 0]]] },
  properties: {
    code: "01", name: "Área de prueba", kind: "comuna", projections: [0, 12],
    sourceName: "Fuente de prueba", sourceUrl: "https://example.com", licenseUrl: "https://example.com/license",
    updatedAt: null,
  },
};

const snapshot: TransportSnapshot = {
  sourceTimestamp: "2026-11-25T19:27:59Z",
  license: "https://example.com/transport-license",
  stops: [
    { id: "inside", name: "Dentro", lat: 1, lon: 1, mode: "metro", osmUrl: "https://example.com/inside" },
    { id: "border", name: "Borde", lat: 0, lon: 1, mode: "cable", osmUrl: "https://example.com/border" },
    { id: "outside", name: "Fuera", lat: 3, lon: 1, mode: "tram", osmUrl: "https://example.com/outside" },
  ],
};

it("mantiene los ceros de población y cuenta solo puntos interiores", () => {
  const facts = buildTerritoryFacts(zone, 2019, snapshot);
  expect(facts.population).toMatchObject({ projected: 12, previousYear: { year: 2018, projected: 0 } });
  expect(facts.transport).toMatchObject({ total: 1, byMode: { metro: 1, cable: 0, tram: 0 } });
});

it("deja explícita una observación ausente sin arrastrar la del año anterior", () => {
  expect(buildTerritoryFacts(zone, 2020, snapshot).population).toBeNull();
  expect(buildTerritoryFacts(zone, 2018, snapshot).population).toMatchObject({ projected: 0, previousYear: null });
});

it("agrupa servicios interiores y distingue la falta de capa", () => {
  const amenities = {
    sourceTimestamp: snapshot.sourceTimestamp,
    license: snapshot.license,
    points: [
      { id: "library-a", name: "Biblioteca", lat: 1, lon: 1, kind: "library" as const, osmUrl: "https://example.com/library" },
      { id: "park-border", name: "Parque en el borde", lat: 0, lon: 1, kind: "park" as const, osmUrl: "https://example.com/park" },
    ],
  };
  const facts = buildTerritoryFacts(zone, 2019, snapshot, amenities);
  expect(facts.amenities?.byKind.library.map(({ name }) => name)).toEqual(["Biblioteca"]);
  expect(facts.amenities?.byKind.park).toEqual([]);
  expect(buildTerritoryFacts(zone, 2019, snapshot).amenities).toBeNull();
});
