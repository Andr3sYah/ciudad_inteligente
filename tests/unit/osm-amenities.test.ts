import { expect, it } from "vitest";
import { parseAmenitySnapshot } from "../../src/services/sources/osm-amenities";

const osm3s = { timestamp_osm_base: "2026-11-25T19:27:59Z" };
const point = { lat: 6.22, lon: -75.59 };

it("consolida el mismo nombre y categoría cerca del punto y conserva categorías distintas", () => {
  const elements = [
    { type: "way", id: 1, center: point, tags: { name: "Ágora", amenity: "library" } },
    { type: "node", id: 2, ...point, tags: { name: "Agora", amenity: "library" } },
    { type: "node", id: 3, ...point, tags: { name: "Agora", leisure: "park" } },
    { type: "node", id: 4, ...point, tags: { name: "Etiqueta de salud excluida", amenity: "hospital" } },
    { type: "node", id: 5, lat: 7, lon: -75.59, tags: { name: "Fuera del mapa", amenity: "library" } },
  ];
  const { points } = parseAmenitySnapshot({ osm3s, elements });
  expect(points.map(({ id }) => id).sort()).toEqual(["node/3", "way/1"]);
});

it("rechaza respuestas parciales y snapshots sin las categorías esperadas", () => {
  expect(() => parseAmenitySnapshot({ osm3s, remark: "incomplete", elements: [] })).toThrow();
  const elements = [{ type: "node", id: 1, ...point, tags: { name: "Parque", leisure: "park" } }];
  expect(() => parseAmenitySnapshot({ osm3s, elements })).toThrow("dos categorías");
});
